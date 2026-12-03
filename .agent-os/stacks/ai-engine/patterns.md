# ai-engine code patterns (`ai-python-langgraph`)

Read on demand when adding a new kind of building block. One short example per block; follow the existing code of the same feature first. Check the installed LangChain/LangGraph version before copying an API. Examples are fragments: `settings`, `budgets`, `TokenAccounting`, `prompts`, `retriever`, `checkpointer`, and `ai_engine` come from the project. Executed against langchain 1.5, langgraph 1.2, langchain-core 1.8 (fake models, no network).

`pyright` strict flags partially unknown types inside LangGraph/LangChain generics (`add_node`, `compile`, `create_agent`, `ainvoke`) and missing stubs for `langgraph.graph`. Keep strict on and relax only those rules (a `strict = [...]` path list cannot be relaxed, so use `typeCheckingMode`):

```toml
[tool.pyright]
include = ["src"]
typeCheckingMode = "strict"
reportMissingTypeStubs = false
reportUnknownMemberType = false
reportUnknownVariableType = false
```

## Gateway

```python
# llm/gateway.py: model construction, budgets, and accounting live here only
from langchain.chat_models import init_chat_model

def chat_model(task: str, *, tenant: str):
    cfg = settings.models[task]  # {"id": "provider:model", "max_tokens": 800, "timeout": 30, "temperature": 0}
    budgets.reserve(tenant=tenant, task=task, max_tokens=cfg.max_tokens)  # raises BudgetExceeded -> 429
    return init_chat_model(
        cfg.id, max_tokens=cfg.max_tokens, timeout=cfg.timeout, max_retries=2, temperature=cfg.temperature,
        callbacks=[TokenAccounting(task=task, tenant=tenant)],  # records input/output/cached tokens and cost; exports metrics
    )
```

The task's fallback model (`settings.models[task].fallback`) is attached inside a gateway helper with `.with_fallbacks([...])`, after `with_structured_output` on both models:

```python
def structured_model[T: BaseModel](task: str, schema: type[T], *, tenant: str):
    primary = chat_model(task, tenant=tenant).with_structured_output(schema)
    fallback_id = settings.models[task].fallback
    if fallback_id is None:
        return primary
    return primary.with_fallbacks([init_chat_model(fallback_id).with_structured_output(schema)])
```

```python
# llm/cache.py: deterministic results only (temperature 0), keyed per tenant
def cache_key(*, tenant: str, model_id: str, prompt_version: str, inputs: dict[str, Any]) -> str:
    normalized = json.dumps(inputs, sort_keys=True, separators=(",", ":"))
    return f"{tenant}:{model_id}:{prompt_version}:{hashlib.sha256(normalized.encode()).hexdigest()}"
```

```python
# Stable-to-volatile message order so provider prompt caching applies
messages = [
    SystemMessage(prompts.answer_v2.system),          # stable
    *tool_schema_messages,                            # stable
    HumanMessage(render_context(sorted(docs, key=lambda d: (d.doc_id, d.position)))),  # deterministic order
    HumanMessage(question),                           # volatile, last
]
```

## Graph

```python
# graphs/answer.py: RAG as an explicit graph
from typing import Any, TypedDict

from langgraph.graph import END, START, StateGraph

from ai_engine.llm import gateway  # import the module, not the function, so tests can monkeypatch gateway.chat_model

class AnswerState(TypedDict):
    question: str
    user: UserContext          # tenant + permissions from the validated token
    docs: list[Chunk]
    answer: Answer             # Pydantic: text + citations

async def retrieve(state: AnswerState) -> dict[str, Any]:
    docs = await retriever.search(state["question"], tenant=state["user"].tenant, acl=state["user"].groups, k=6)
    return {"docs": docs}

async def generate(state: AnswerState) -> dict[str, Any]:
    model = gateway.chat_model("answer", tenant=state["user"].tenant).with_structured_output(Answer)
    return {"answer": await model.ainvoke(prompts.answer_v1(question=state["question"], docs=state["docs"]))}

graph = StateGraph(AnswerState)
graph.add_node(retrieve)
graph.add_node(generate)
graph.add_edge(START, "retrieve")
graph.add_edge("retrieve", "generate")
graph.add_edge("generate", END)
answer_graph = graph.compile(checkpointer=checkpointer)
```

The MongoDB checkpointer (`langgraph-checkpoint-mongodb`, database `ai`; DEC-022) is opened once at startup:

```python
# main.py lifespan
from langgraph.checkpoint.mongodb.aio import AsyncMongoDBSaver

async with AsyncMongoDBSaver.from_conn_string(settings.mongodb_uri, db_name="ai") as checkpointer:
    app.state.answer_graph = graph.compile(checkpointer=checkpointer)
    yield
```

Every call passes `config={"configurable": {"thread_id": f"{user.id}:{thread_id}"}}` so checkpoints are keyed by user and thread.

## Agent

```python
# graphs/support_agent.py
from langchain.agents import create_agent

agent = create_agent(
    model=gateway.chat_model("agent", tenant=user.tenant),
    tools=[lookup_order, search_manuals],           # closed list from tools/
    system_prompt=prompts.agent_v1.system,
    checkpointer=checkpointer,                       # required for interrupt/resume
)
result = await agent.ainvoke(
    {"messages": [{"role": "user", "content": question}]},
    config={"recursion_limit": settings.agent_max_steps, "configurable": {"thread_id": thread_id}},
)
```

Tools marked `requires_approval` run behind a LangGraph `interrupt(...)`; the API resumes the same `thread_id` with the user's decision (needs the checkpointer).

```python
# tools/refunds.py
from typing import Any

from langchain_core.tools import tool
from langgraph.types import Command, interrupt

@tool
def refund_order(order_id: str, amount: float) -> str:
    """Refund an order after human approval."""
    decision: dict[str, Any] = interrupt({"action": "refund_order", "order_id": order_id, "amount": amount})
    if not decision.get("approved"):
        return "rejected by the approver"
    return do_refund(order_id, amount)

# the first ainvoke returns result["__interrupt__"] (payload in [0].value); resume the same thread:
result = await agent.ainvoke(Command(resume={"approved": True}), config=config)
```

## Retrieval

```python
# retrieval/retriever.py: organization and ACL filters live in the vector query, never after the fact
PIPELINE = [
    {"$vectorSearch": {
        "index": "chunks_vector",
        "path": "embedding",
        "queryVector": query_vector,
        "numCandidates": k * 20,
        "limit": k,
        "filter": {"organizationId": organization_id, "acl": {"$in": groups}},
    }},
    {"$project": {"chunk_id": 1, "doc_id": 1, "text": 1, "score": {"$meta": "vectorSearchScore"}}},
]
```

```python
# retrieval/ingest.py: idempotent upsert with stable ids
chunk_id = f"{doc_id}:{version}:{position}"
# collection.update_one({"_id": chunk_id}, {"$set": {"text": text, "embedding": embedding, "updatedAt": now}}, upsert=True)
```

## Tests

`GenericFakeChatModel` does not implement `bind_tools`, so `with_structured_output(...)` and `create_agent` raise `NotImplementedError` with it as is. Use one shared subclass and script structured output and tool calls as `AIMessage(tool_calls=[...])` (the tool name is the schema class name, `Answer` here):

```python
# tests/fakes.py
from collections.abc import Sequence
from typing import Any

from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.runnables import Runnable

class FakeChatModel(GenericFakeChatModel):
    def bind_tools(self, tools: Sequence[Any], *, tool_choice: str | None = None, **kwargs: Any) -> Runnable[Any, Any]:
        return self
```

```python
from langchain_core.messages import AIMessage

async def test_answer_cites_sources(monkeypatch):
    reply = AIMessage(content="", tool_calls=[{"name": "Answer", "args": {"text": "...", "citations": ["doc-1"]}, "id": "c1"}])
    fake = FakeChatModel(messages=iter([reply]))
    monkeypatch.setattr(gateway, "chat_model", lambda task, tenant: fake)
    result = await answer_graph.ainvoke({"question": "...", "user": user_a}, config=thread_config)
    assert result["answer"].citations == ["doc-1"]
```

```python
# interrupt before an approval-required tool: the first call pauses, Command(resume=...) continues
async def test_refund_requires_approval():
    call = AIMessage(content="", tool_calls=[{"name": "refund_order", "args": {"order_id": "7", "amount": 5.0}, "id": "c1"}])
    fake = FakeChatModel(messages=iter([call, AIMessage(content="refunded")]))
    agent = create_agent(model=fake, tools=[refund_order], checkpointer=InMemorySaver())
    config = {"configurable": {"thread_id": "t1"}}
    paused = await agent.ainvoke({"messages": [{"role": "user", "content": "refund 7"}]}, config=config)
    assert paused["__interrupt__"][0].value["order_id"] == "7"
    done = await agent.ainvoke(Command(resume={"approved": True}), config=config)
    assert done["messages"][-1].content == "refunded"
```

```python
# tests/retrieval: cross-tenant probe against the MongoDB Testcontainer (Atlas Vector Search fake or local Atlas)
async def test_other_tenant_gets_nothing(mongo_with_chunks):
    assert await retriever.search("secret plan", tenant="tenant-b", acl=["all"], k=6) == []
```

```python
# tests/unit/test_gateway.py: budget enforcement
def test_request_over_tenant_budget_is_rejected():
    budgets.set_remaining(tenant="t1", tokens=10)
    with pytest.raises(BudgetExceeded):
        gateway.chat_model("answer", tenant="t1")
```

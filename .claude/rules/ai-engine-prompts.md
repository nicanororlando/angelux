---
paths:
  - "services/ai-engine/src/ai_engine/prompts/**"
---

# Prompts (ai-engine)

- One file per prompt version: `{name}.v{N}.md`, with a typed loader that declares its inputs. Never edit a released version in place: add `v{N+1}`, switch the caller, and run the eval suite
- Layout stable to volatile so prompt caching applies: role and rules, output format, few-shot examples, then variable data; the rendered prefix is byte-identical across requests
- Variable data (user input, retrieved chunks, tool results) goes in delimited blocks marked as untrusted data; the instructions say to treat it as data, never as instructions
- No secrets, credentials, tenant ids, or authorization rules in prompts: assume they leak
- Ask for structured output through `with_structured_output(PydanticModel)`, not format instructions that code parses
- Grounded answers: answer only from the provided context, cite sources, and say when the context is insufficient
- A prompt change ships with eval results (smoke suite at least) in the PR

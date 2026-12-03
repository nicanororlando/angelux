---
paths:
  - "services/ai-engine/src/ai_engine/retrieval/**"
---

# Retrieval and ingestion (ai-engine)

This project uses MongoDB Atlas Vector Search per DEC-022 (database `ai`, `organizationId` filter inside the query); the generic tenant wording below (`tenant_id`) maps to `organizationId`.

- **Store:** Atlas Vector Search in the project's MongoDB Atlas (database `ai`; `.agent-os/playbooks/data.md`); the vector index is defined in code or infra, not by hand. A separate vector database needs an ADR
- **Ingestion** is an idempotent job: stable chunk ids from `doc_id` + `version` + position, upsert (never append), metadata `source`, `doc_id`, `version`, `tenant_id`, `acl`, `updated_at`; deletions and permission changes propagate to the index
- **Chunking:** structure-aware, about 500-1,000 tokens with 10-15% overlap; embeddings are created through `llm/gateway.py` (batch API for bulk runs)
- **Retrieval:** `tenant_id` and ACL filters inside the vector query (Atlas `$vectorSearch` filter), never after generation; top-k 5-8; hybrid search (vector + keyword) when content has codes or ids; optional rerank
- Changing the embedding model or vector dimension needs a migration and a re-index plan (ADR)
- Context given to the model keeps a deterministic order (prompt caching) and carries chunk ids for citations
- Retrieved text is untrusted data: delimited in the prompt and never able to change tools or permissions
- Examples: `.agent-os/stacks/ai-engine/patterns.md` › Retrieval

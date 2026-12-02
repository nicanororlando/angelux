---
paths:
  - "services/business-svc/src/**/Persistence/**"
  - "services/business-svc/src/**/Migrations/**"
  - "services/business-svc/src/**/*Repository.cs"
  - "services/business-svc/src/**/*DbContext.cs"
  - "services/business-svc/src/**/Mongo/**"
---

# Data (business-svc)

Guidance on stores, schemas and migrations: `.agent-os/playbooks/data.md`. Patterns: `.agent-os/stacks/business-svc/patterns.md` › Repository.

## MongoDB

- Register `IMongoClient` as a singleton and resolve collections from `IMongoDatabase`; one repository per aggregate
- Every filter and sort has an index created by the initializer under `Infrastructure/Mongo`; check new queries with `explain` before merging
- Reads are bounded (`Skip`/`Limit`, deterministic sort ending on a unique field) and projected to the fields the list needs; never `ToListAsync()` on an unbounded query
- Optimistic concurrency: a `Version` field in the filter and `$inc` on update; zero modified documents → `409`
- Partial changes use atomic operators (`$set`, `$inc`, `$push`), not read-modify-replace; transactions only when documents must change together
- Register `GuidSerializer(GuidRepresentation.Standard)` once at startup (driver 3.x requires an explicit representation)
- Timestamps are `DateTime` with `DateTimeKind.Utc` in documents (a `DateTimeOffset` is stored as an array and cannot be sorted or range-queried)
- Never build filters from strings or raw JSON, use `$where`, or pass unescaped input to `$regex` (`Regex.Escape`, anchored or limited); use `Builders<T>.Filter` or LINQ
- Schema evolution: `[BsonIgnoreExtraElements]`, new fields nullable or defaulted, a migration for renames or type changes
- Expose a separate public id (string or UUID), never `ObjectId` or `_id`

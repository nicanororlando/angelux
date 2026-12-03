---
paths:
  - "infra/modules/**"
---

# Modules (infra)

- One module per capability (edge and routing, registry, runtime per component, data store, secrets container, identity, observability, budget); a module never reads another environment's state
- `variables.tf`: every variable typed, described, and validated where a bad value is costly (SKU, replica counts, CIDRs); defaults only for values safe in every environment
- `outputs.tf`: expose only what other modules or apps consume; no secret values, and `sensitive = true` on anything credential-adjacent
- `README.md` per module: purpose, inputs that change cost, outputs
- Tags come in through a single `tags` variable merged onto every resource; Vercel resources have no tags, so encode `app`, `env`, `owner` in the project name and the module README
- Resource-generated secrets (Vercel bypass, Entra client secrets, Atlas passwords, `random_password` origin token) are allowed in HCP Terraform state only: expose them as `sensitive` outputs or write them to Key Vault
- Data-store modules: private networking, encryption at rest, backup retention, and `prevent_destroy` or deletion protection driven by a variable that is on in prod
- Compute modules take `min_replicas` and `size` as variables so n2a can scale to zero and run on the smallest tier
- Database modules default to MongoDB Atlas (DEC-022, DEC-024) and the lowest tier; larger tiers come from `envs/{env}` variables
- Run `terraform fmt -recursive`, `tflint --recursive`, and `trivy config` before pushing; add a `moved` block when renaming or restructuring so the plan shows no destroy
- Examples: `.agent-os/stacks/infra/patterns.md`

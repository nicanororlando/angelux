---
paths:
  - "infra/envs/**"
---

# Environment roots (infra)

- Which roots exist follows the environment mode: `n2a` and `prod` in lean, plus `n1` in standard. Never create a root the mode does not have
- `main.tf` contains module calls only; resources live in `modules/`
- `backend.tf` points to the remote state of this environment only, with locking; no backend values from secrets
- `{env}.auto.tfvars` holds sizes, scale, access, and data settings, never secrets; differences between environments appear here and nowhere else
- `n2a`: minimum replicas 0, lowest database tier, no Front Door or WAF unless the spec requires it, non-prod access restriction and `noindex` at the edge
- `n1` (standard only): production-like shape at reduced size, anonymized data only
- `prod`: minimum replicas 1, deletion protection and backups on, budget alert tuned to real traffic
- Per environment, separate Vercel project (`angelux-{env}`), Azure resource group (`rg-angelux-{env}`), Key Vault, Entra tenant, and Atlas project; names and URLs come from `delivery.md` (`n2a.angelux.io`, `angelux.io`; DEC-027)
- `prod` backend resources (resource group, Atlas) are created at the go-live; until then prod is the public site on Vercel only (DEC-027)
- Every root declares a budget alert and passes the tags `app`, `env`, `component`, `owner`, `cost-center`
- Environment URLs are the ones in `.agent-os/product/delivery.md`; DNS and certificates are code here
- Apply runs only from the pipeline with that environment's apply identity; a PR must show the plan of every root it changes

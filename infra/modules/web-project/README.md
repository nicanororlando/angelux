# web-project

One Vercel project for the Angelux web app, named `angelux-{env}`. Vercel projects have no tags, so app (`angelux`) and env are in the name; the owner is nicanororlando.

| Variable | Type | Default | Description |
|---|---|---|---|
| `env` | string | required | `n2a` or `prod` |
| `protected` | bool | required | Vercel Authentication plus an automation bypass |
| `protection_deployment_type` | string | `all_deployments` | Or `standard_protection_new`, which leaves production custom domains public |
| `domain` | string | `null` | Custom domain; `null` serves `angelux-{env}.vercel.app` |

Outputs: `project_id`, `url`, `automation_bypass_secret` (sensitive).

- No Git integration: the pipeline deploys.
- The roots load this module from `../../modules`, so each HCP workspace needs its Terraform Working Directory set to `infra/envs/{env}`; otherwise a remote run does not upload the module.
- The bypass secret lives in HCP Terraform state. Rotate it by replacing `module.web_project.vercel_project_protection_bypass.automation[0]`.
- DNS records for a custom domain are not managed here.
- `url` assumes the `angelux-{env}.vercel.app` alias is free.

Tests (mocked provider, no token): `terraform init && terraform test`.

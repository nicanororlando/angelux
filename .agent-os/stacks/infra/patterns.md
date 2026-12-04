# infra code patterns (`infra-terraform`)

Read on demand when adding a new kind of building block. Names are illustrative; use the provider of `vercel + azure`.

## Remote state and pinned providers (`envs/{env}/backend.tf`, `versions.tf`)

```hcl
terraform {
  required_version = "~> 1.9"

  backend "azurerm" {
    resource_group_name  = "rg-tfstate-angelux"
    storage_account_name = "tfstateangelux"
    container_name       = "tfstate"
    key                  = "n2a.tfstate"
    use_oidc             = true
  }

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}
```

## Environment root (`envs/{env}/main.tf`)

```hcl
locals {
  tags = {
    app         = var.app
    env         = var.env
    component   = "infra"
    owner       = var.owner
    cost-center = var.cost_center
  }
}

module "runtime_api" {
  source       = "../../modules/container-app"
  name         = "${var.app}-${var.env}-api"
  min_replicas = var.api_min_replicas # n2a: 0, prod: 1
  image        = var.api_image
  tags         = local.tags
}

module "budget" {
  source       = "../../modules/budget"
  amount       = var.monthly_budget
  alert_emails = var.budget_alert_emails
  tags         = local.tags
}
```

```hcl
# envs/n2a/n2a.auto.tfvars (no secrets)
env              = "n2a"
api_min_replicas = 0
db_tier          = "flex"        # prod: "M10"
monthly_budget   = 50
```

## MongoDB Atlas cluster (one project per environment)

```hcl
resource "mongodbatlas_advanced_cluster" "this" {
  project_id                     = var.atlas_project_id
  name                           = "${var.app}-${var.env}"
  cluster_type                   = "REPLICASET"
  termination_protection_enabled = var.db_deletion_protection # true in prod

  replication_specs = [{
    region_configs = [{
      provider_name = "AZURE"
      region_name   = var.atlas_region # same region as the Container Apps
      priority      = 7
      electable_specs = {
        instance_size = var.db_instance_size # prod: M10, autoscaling up to M30 (DEC-027)
        node_count    = 3
      }
    }]
  }]
}
```

n2a runs on the Flex tier (`mongodbatlas_flex_cluster`). Access is by private endpoint or an IP allowlist from `envs/{env}` variables; application users are created per environment with the least privilege and their passwords never appear in code (`## Secret container`).

## Secret container (no value)

```hcl
resource "azurerm_key_vault_secret" "db_url" {
  name         = "database-url"
  key_vault_id = var.key_vault_id
  value        = "set-out-of-band"
  tags         = var.tags

  lifecycle {
    ignore_changes = [value] # the real value is written outside Terraform; documented in delivery.md
  }
}
```

## Moved block (restructuring without a destroy)

```hcl
moved {
  from = azurerm_container_app.api
  to   = module.runtime_api.azurerm_container_app.this
}
```

## Plan workflow step (read-only identity)

See `ci.yml`: the `plan` job runs in the GitHub Environment `plan-{env}` (required reviewers on n1 and prod, because the plan runs PR code), logs in through OIDC with the read-only plan identity whose federated credential trusts only the subject `environment:plan-{env}`, runs `terraform plan -lock=false`, and writes the summary to the PR.

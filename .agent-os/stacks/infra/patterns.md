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
db_sku_name      = "B_Standard_B1ms"
monthly_budget   = 50
```

## PostgreSQL Flexible Server (Burstable, private)

```hcl
resource "azurerm_postgresql_flexible_server" "this" {
  name                          = "${var.app}-${var.env}-pg"
  resource_group_name           = var.resource_group_name
  location                      = var.region
  version                       = "16"
  sku_name                      = var.db_sku_name # lowest tier: B_Standard_B1ms
  storage_mb                    = var.db_storage_mb
  backup_retention_days         = var.backup_retention_days
  public_network_access_enabled = false
  delegated_subnet_id           = var.db_subnet_id
  private_dns_zone_id           = var.private_dns_zone_id
  authentication {
    active_directory_auth_enabled = true
    password_auth_enabled         = false
  }
  tags = var.tags

  lifecycle {
    prevent_destroy = false # set true in prod through a wrapper module or a policy check
  }
}
```

Alternatives per `.agent-os/playbooks/data.md`: RDS or Aurora Serverless v2 (`aws_rds_cluster` with `serverlessv2_scaling_configuration`, min capacity at the lowest value), or Neon through its Terraform provider (one project per environment, branches for previews).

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

See `ci.yml`: the `plan` job logs in with the plan identity through OIDC, runs `terraform plan -lock=false`, and writes the summary to the PR.

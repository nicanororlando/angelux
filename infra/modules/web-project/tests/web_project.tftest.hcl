mock_provider "vercel" {}

variables {
  env       = "n2a"
  protected = true
}

run "protected_project_has_authentication_and_bypass" {
  assert {
    condition     = vercel_project.this.vercel_authentication.deployment_type == "all_deployments"
    error_message = "A protected project must require Vercel Authentication on all deployments."
  }

  assert {
    condition     = length(vercel_project_protection_bypass.automation) == 1
    error_message = "A protected project must have an automation bypass."
  }

  assert {
    condition     = nonsensitive(output.automation_bypass_secret != null)
    error_message = "A protected project must output the bypass secret."
  }
}

run "public_project_has_no_protection_or_bypass" {
  variables {
    env       = "prod"
    protected = false
  }

  assert {
    condition     = vercel_project.this.vercel_authentication.deployment_type == "none"
    error_message = "A public project must not require authentication."
  }

  assert {
    condition     = length(vercel_project_protection_bypass.automation) == 0
    error_message = "A public project must not have a bypass."
  }

  assert {
    condition     = output.automation_bypass_secret == null
    error_message = "A public project must not output a bypass secret."
  }
}

run "project_is_named_by_env_and_has_no_git_integration" {
  assert {
    condition     = vercel_project.this.name == "angelux-n2a"
    error_message = "The project name must be angelux-{env}."
  }

  assert {
    condition     = vercel_project.this.framework == "vite" && vercel_project.this.root_directory == "apps/web"
    error_message = "The project must build apps/web with vite."
  }

  assert {
    condition     = vercel_project.this.git_repository == null
    error_message = "Deployments come from the pipeline, never from Git integration."
  }
}

run "without_domain_uses_vercel_app_url" {
  assert {
    condition     = length(vercel_project_domain.this) == 0 && output.url == "https://angelux-n2a.vercel.app"
    error_message = "Without a domain there is no domain resource and the URL is *.vercel.app."
  }
}

run "with_domain_attaches_it" {
  variables {
    domain = "n2a.example.com"
  }

  assert {
    condition     = vercel_project_domain.this[0].domain == "n2a.example.com" && output.url == "https://n2a.example.com"
    error_message = "The domain must be attached and used as the URL."
  }
}

run "rejects_unknown_env" {
  command = plan

  variables {
    env = "n1"
  }

  expect_failures = [var.env]
}

run "rejects_domain_with_scheme" {
  command = plan

  variables {
    domain = "https://example.com"
  }

  expect_failures = [var.domain]
}

run "rejects_unknown_protection_type" {
  command = plan

  variables {
    protection_deployment_type = "none"
  }

  expect_failures = [var.protection_deployment_type]
}

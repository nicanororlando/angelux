variable "env" {
  type        = string
  description = "Environment name; the project is angelux-{env}."

  validation {
    condition     = contains(["n2a", "prod"], var.env)
    error_message = "env must be n2a or prod."
  }
}

variable "protected" {
  type        = bool
  description = "Require Vercel Authentication and create an automation bypass."
}

variable "protection_deployment_type" {
  type        = string
  description = "Deployments that require authentication when protected. all_deployments may need a paid plan."
  default     = "all_deployments"

  validation {
    condition     = contains(["all_deployments", "standard_protection_new"], var.protection_deployment_type)
    error_message = "protection_deployment_type must be all_deployments or standard_protection_new."
  }
}

variable "domain" {
  type        = string
  description = "Custom domain (host name only). Null serves the project at *.vercel.app."
  default     = null

  validation {
    condition     = var.domain == null || can(regex("^([a-z0-9]([a-z0-9-]*[a-z0-9])?\\.)+[a-z]{2,}$", var.domain))
    error_message = "domain must be a lowercase host name without scheme, port, or path."
  }
}

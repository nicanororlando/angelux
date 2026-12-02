output "project_id" {
  description = "Vercel project id."
  value       = vercel_project.this.id
}

output "url" {
  description = "Public URL of the environment."
  value       = "https://${var.domain == null ? "${local.name}.vercel.app" : var.domain}"
}

output "automation_bypass_secret" {
  description = "Value for the x-vercel-protection-bypass header; null when not protected."
  value       = one(vercel_project_protection_bypass.automation[*].secret)
  sensitive   = true
}

output "project_id" {
  description = "Vercel project id."
  value       = module.web_project.project_id
}

output "url" {
  description = "Public URL of the environment."
  value       = module.web_project.url
}

output "automation_bypass_secret" {
  description = "Value for the x-vercel-protection-bypass header; null when not protected."
  value       = module.web_project.automation_bypass_secret
  sensitive   = true
}

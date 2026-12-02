variable "vercel_team" {
  type        = string
  description = "Vercel team slug or id; null uses the token's default scope."
  default     = null
}

variable "protected" {
  type        = bool
  description = "Require Vercel Authentication and create an automation bypass."
}

variable "domain" {
  type        = string
  description = "Custom domain; null serves *.vercel.app."
  default     = null
}

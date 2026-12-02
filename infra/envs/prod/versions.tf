terraform {
  required_version = "~> 1.9"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 5.29"
    }
  }
}

# The token comes from VERCEL_API_TOKEN (HCP workspace variable).
provider "vercel" {
  team = var.vercel_team
}

# The organization comes from TF_CLOUD_ORGANIZATION.
terraform {
  cloud {
    workspaces {
      name = "angelux-prod"
    }
  }
}

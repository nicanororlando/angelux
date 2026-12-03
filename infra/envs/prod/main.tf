module "web_project" {
  source = "../../modules/web-project"

  env       = "prod"
  protected = var.protected
  domain    = var.domain
}

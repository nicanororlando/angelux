module "web_project" {
  source = "../../modules/web-project"

  env       = "n2a"
  protected = var.protected
  domain    = var.domain
}

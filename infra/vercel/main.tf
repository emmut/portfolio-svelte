terraform {
  required_version = ">= 1.6"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "5.33.4"
    }
  }
}

variable "team_id" {
  description = "ID för Vercel-teamet som äger båda projekten."
  type        = string
}

variable "web_project_id" {
  description = "Vercel Project ID för portfolio-svelte."
  type        = string
}

variable "cms_project_id" {
  description = "Vercel Project ID för portfolio-cms."
  type        = string
}

provider "vercel" {
  team = var.team_id
}

resource "vercel_microfrontend_group" "portfolio" {
  name = "Portfolio"

  default_app = {
    project_id    = var.web_project_id
    default_route = "/"
  }
}

resource "vercel_microfrontend_group_membership" "cms" {
  microfrontend_group_id = vercel_microfrontend_group.portfolio.id
  project_id             = var.cms_project_id
  default_route          = "/admin"
}

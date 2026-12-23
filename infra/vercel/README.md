# Vercel Microfrontends med Terraform

Terraform använder de befintliga projekten `portfolio-svelte` och `portfolio-cms`. Den skapar gruppen **Portfolio** och lägger till CMS-projektet. Webbprojektet är standardapp. Rutter och byggfiler konfigureras i [microfrontends.json](../../apps/web/microfrontends.json).

Hämta team-ID i Vercels teaminställningar och respektive projekt-ID i projektinställningarna. Använd en Vercel-token som kan hantera Microfrontends för teamet och båda projekten. Terraform läser token från `VERCEL_API_TOKEN`.

Kör från repots rot.

```sh
export TF_VAR_team_id=team_...
export TF_VAR_web_project_id=prj_...
export TF_VAR_cms_project_id=prj_...

terraform -chdir=infra/vercel init
terraform -chdir=infra/vercel plan
terraform -chdir=infra/vercel apply
```

Om projekten redan är med i en grupp, importera gruppen och medlemskapet till Terraform före `apply`.

```sh
terraform -chdir=infra/vercel import vercel_microfrontend_group.portfolio mfe_...
terraform -chdir=infra/vercel import vercel_microfrontend_group_membership.cms mfe_.../prj_...
```

Spara Terraform-state för nästa körning. Driftsätt sedan webbprojektet på nytt till produktion så att Vercel aktiverar routingen. Kontrollera `/admin`, `/api/payload/projects` och startsidan på portfolions domän.

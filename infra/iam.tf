# Una cuenta de servicio por servicio de Cloud Run, con lo mínimo que necesita.
resource "google_service_account" "run" {
  for_each     = toset(["endosos-api", "rutas-api", "frontend"])
  account_id   = "run-${each.key}"
  display_name = "Cloud Run · ${each.key}"
}

locals {
  # Qué secretos lee cada cuenta
  acceso_secretos = {
    "endosos-api/jwt-secret"    = { sa = "endosos-api", secreto = "jwt-secret" }
    "endosos-api/client-secret" = { sa = "endosos-api", secreto = "client-secret" }
    "endosos-api/database-url"  = { sa = "endosos-api", secreto = "database-url" }
    "rutas-api/jwt-secret"      = { sa = "rutas-api", secreto = "jwt-secret" }
    "rutas-api/client-secret"   = { sa = "rutas-api", secreto = "client-secret" }
  }
  cuenta_build = "serviceAccount:${data.google_project.this.number}-compute@developer.gserviceaccount.com"
}

resource "google_secret_manager_secret_iam_member" "run" {
  for_each  = local.acceso_secretos
  secret_id = google_secret_manager_secret.s[each.value.secreto].id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.run[each.value.sa].member
}

resource "google_project_iam_member" "endosos_sql" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = google_service_account.run["endosos-api"].member
}

# Cuenta que usa Cloud Build: compila, sube imágenes y lee la clave del cliente para compilar el frontend.
resource "google_project_iam_member" "build" {
  project = var.project_id
  role    = "roles/cloudbuild.builds.builder"
  member  = local.cuenta_build
}

resource "google_secret_manager_secret_iam_member" "build_client" {
  secret_id = google_secret_manager_secret.s["client-secret"].id
  role      = "roles/secretmanager.secretAccessor"
  member    = local.cuenta_build
}

# Los tres servicios son públicos; la seguridad de las APIs es el JWT dentro del código.
resource "google_cloud_run_v2_service_iam_member" "publico" {
  for_each = {
    endosos-api = google_cloud_run_v2_service.endosos.name
    rutas-api   = google_cloud_run_v2_service.rutas.name
    frontend    = google_cloud_run_v2_service.frontend.name
  }
  location = var.region
  name     = each.value
  role     = "roles/run.invoker"
  member   = "allUsers"
}

data "google_project" "this" {}

locals {
  registry = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.reto.repository_id}"

  # Cloud Run publica cada servicio también en esta dirección fija (con el número del proyecto).
  # Se conoce antes de desplegar, así el frontend se compila con las URLs de las APIs sin dependencias circulares.
  url_fija = { for s in ["endosos-api", "rutas-api", "frontend"] :
  s => "https://${s}-${data.google_project.this.number}.${var.region}.run.app" }

  # Las APIs aceptan llamadas solo desde el frontend (sus dos direcciones).
  cors_origins = join(",", [local.url_fija["frontend"], google_cloud_run_v2_service.frontend.uri])

  sql_connection = google_sql_database_instance.endosos.connection_name
}

resource "google_project_service" "apis" {
  for_each = toset([
    "run.googleapis.com",
    "cloudbuild.googleapis.com",
    "artifactregistry.googleapis.com",
    "secretmanager.googleapis.com",
    "sqladmin.googleapis.com",
    "compute.googleapis.com",
    "iam.googleapis.com",
    "cloudresourcemanager.googleapis.com",
  ])
  service            = each.value
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "reto" {
  repository_id = "reto"
  location      = var.region
  format        = "DOCKER"
  description   = "Imágenes de endosos-api, rutas-api y frontend"
  depends_on    = [google_project_service.apis]
}

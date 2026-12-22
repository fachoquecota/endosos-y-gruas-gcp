resource "google_cloud_run_v2_service" "endosos" {
  name                = "endosos-api"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false

  template {
    service_account = google_service_account.run["endosos-api"].email

    scaling {
      min_instance_count = 0
      max_instance_count = 2
    }

    volumes {
      name = "cloudsql"
      cloud_sql_instance {
        instances = [local.sql_connection]
      }
    }

    containers {
      image = "${local.registry}/endosos-api:${var.image_tag}"

      resources {
        limits   = { cpu = "1", memory = "512Mi" }
        cpu_idle = true
      }

      env {
        name  = "CLIENT_ID"
        value = var.client_id
      }
      env {
        name  = "DB_SSL"
        value = "false"
      }
      env {
        name  = "CORS_ORIGIN"
        value = local.cors_origins
      }
      dynamic "env" {
        for_each = { JWT_SECRET = "jwt-secret", CLIENT_SECRET = "client-secret", DATABASE_URL = "database-url" }
        content {
          name = env.key
          value_source {
            secret_key_ref {
              secret  = google_secret_manager_secret.s[env.value].secret_id
              version = google_secret_manager_secret_version.s[env.value].version # versión fija: al rotar, nueva revisión
            }
          }
        }
      }

      volume_mounts {
        name       = "cloudsql"
        mount_path = "/cloudsql"
      }
    }
  }

  lifecycle {
    ignore_changes = [client, client_version, scaling] # scaling del servicio: lo maneja Cloud Run
  }

  depends_on = [google_secret_manager_secret_iam_member.run, google_project_iam_member.endosos_sql]
}

resource "google_cloud_run_v2_service" "rutas" {
  name                = "rutas-api"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false

  template {
    service_account = google_service_account.run["rutas-api"].email

    scaling {
      min_instance_count = 0
      max_instance_count = 2
    }

    containers {
      image = "${local.registry}/rutas-api:${var.image_tag}"

      resources {
        limits   = { cpu = "1", memory = "256Mi" }
        cpu_idle = true
      }

      env {
        name  = "CLIENT_ID"
        value = var.client_id
      }
      env {
        name  = "CORS_ORIGIN"
        value = local.cors_origins
      }
      dynamic "env" {
        for_each = { JWT_SECRET = "jwt-secret", CLIENT_SECRET = "client-secret" }
        content {
          name = env.key
          value_source {
            secret_key_ref {
              secret  = google_secret_manager_secret.s[env.value].secret_id
              version = google_secret_manager_secret_version.s[env.value].version
            }
          }
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [client, client_version, scaling] # scaling del servicio: lo maneja Cloud Run
  }

  depends_on = [google_secret_manager_secret_iam_member.run]
}

# El frontend es estático (nginx): las URLs de las APIs y el id del cliente se inyectan al compilar (cloudbuild.yaml).
resource "google_cloud_run_v2_service" "frontend" {
  name                = "frontend"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  deletion_protection = false

  template {
    service_account = google_service_account.run["frontend"].email

    scaling {
      min_instance_count = 0
      max_instance_count = 2
    }

    containers {
      image = "${local.registry}/frontend:${var.image_tag}"

      resources {
        limits   = { cpu = "1", memory = "256Mi" }
        cpu_idle = true
      }
    }
  }

  lifecycle {
    ignore_changes = [client, client_version, scaling] # scaling del servicio: lo maneja Cloud Run
  }
}

# Job que carga el esquema y las plantillas en la base (no hace nada si ya están).
# Se ejecuta con: gcloud run jobs execute db-init --region <región> --wait
resource "google_cloud_run_v2_job" "db_init" {
  name                = "db-init"
  location            = var.region
  deletion_protection = false

  template {
    task_count = 1
    template {
      service_account = google_service_account.run["endosos-api"].email
      max_retries     = 1
      timeout         = "300s"

      volumes {
        name = "cloudsql"
        cloud_sql_instance {
          instances = [local.sql_connection]
        }
      }

      containers {
        image = "${local.registry}/db-init:${var.image_tag}"

        env {
          name = "DATABASE_URL"
          value_source {
            secret_key_ref {
              secret  = google_secret_manager_secret.s["database-url"].secret_id
              version = google_secret_manager_secret_version.s["database-url"].version
            }
          }
        }

        volume_mounts {
          name       = "cloudsql"
          mount_path = "/cloudsql"
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [client, client_version]
  }

  depends_on = [google_secret_manager_secret_iam_member.run, google_project_iam_member.endosos_sql]
}

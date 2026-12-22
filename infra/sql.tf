resource "google_sql_database_instance" "endosos" {
  name                = "endosos-db"
  database_version    = "POSTGRES_16"
  region              = var.region
  deletion_protection = var.sql_deletion_protection

  settings {
    edition           = "ENTERPRISE"
    tier              = var.sql_tier
    availability_type = "ZONAL"
    disk_type         = "PD_HDD"
    disk_size         = 10

    backup_configuration {
      enabled = false # demo: sin respaldos para gastar lo mínimo
    }

    ip_configuration {
      ipv4_enabled = true # sin redes autorizadas: solo entra el conector de Cloud SQL (IAM)
    }
  }

  depends_on = [google_project_service.apis]
}

resource "google_sql_database" "endosos" {
  name     = "endosos"
  instance = google_sql_database_instance.endosos.name
}

resource "google_sql_user" "endosos" {
  name     = "endosos"
  instance = google_sql_database_instance.endosos.name
  password = random_password.db.result
}

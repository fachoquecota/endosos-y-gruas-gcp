# Las claves se generan al azar y solo viven en Secret Manager (y en el estado cifrado del bucket).
resource "random_password" "jwt" {
  length  = 64
  special = false
}

resource "random_password" "client" {
  length  = 48
  special = false
}

resource "random_password" "db" {
  length  = 40
  special = false
}

locals {
  secretos = {
    "jwt-secret"    = random_password.jwt.result
    "client-secret" = random_password.client.result
    "db-password"   = random_password.db.result
    "database-url"  = "postgres://${google_sql_user.endosos.name}:${random_password.db.result}@/${google_sql_database.endosos.name}?host=/cloudsql/${local.sql_connection}"
  }
}

resource "google_secret_manager_secret" "s" {
  for_each  = toset(keys(local.secretos))
  secret_id = each.key

  replication {
    auto {}
  }

  depends_on = [google_project_service.apis]
}

resource "google_secret_manager_secret_version" "s" {
  for_each    = google_secret_manager_secret.s
  secret      = each.value.id
  secret_data = local.secretos[each.key]
}

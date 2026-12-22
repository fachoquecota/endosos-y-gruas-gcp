output "frontend_url" {
  value = google_cloud_run_v2_service.frontend.uri
}

output "endosos_api_url" {
  value = google_cloud_run_v2_service.endosos.uri
}

output "rutas_api_url" {
  value = google_cloud_run_v2_service.rutas.uri
}

output "urls_fijas" {
  description = "Direcciones fijas de Cloud Run (las usa el frontend al compilar)."
  value       = local.url_fija
}

output "sql_connection_name" {
  value = local.sql_connection
}

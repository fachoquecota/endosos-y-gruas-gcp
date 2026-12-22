variable "project_id" {
  description = "Id del proyecto de GCP."
  type        = string
}

variable "region" {
  description = "Región de Cloud Run, Cloud SQL y Artifact Registry."
  type        = string
  default     = "us-central1"
}

variable "image_tag" {
  description = "Versión de las imágenes que publica el pipeline (cloudbuild.yaml)."
  type        = string
  default     = "1.0.0"
}

variable "client_id" {
  description = "Id del cliente que pide el token JWT (el frontend)."
  type        = string
  default     = "reto-frontend"
}

variable "sql_tier" {
  description = "Máquina de Cloud SQL. db-f1-micro es la más barata."
  type        = string
  default     = "db-f1-micro"
}

variable "sql_deletion_protection" {
  description = "Impide borrar la base por error. Ponerla en false antes de un terraform destroy."
  type        = bool
  default     = true
}

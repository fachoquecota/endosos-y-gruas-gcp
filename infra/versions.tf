terraform {
  required_version = ">= 1.7"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # El bucket se pasa al iniciar:
  #   terraform init -backend-config="bucket=<proyecto>-tfstate"
  backend "gcs" {
    prefix = "reto-interseguro"
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

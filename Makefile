# Despliegue completo en Google Cloud con Terraform + Cloud Build.
# Pensado para Cloud Shell (ya trae gcloud, make y curl).
#
#   make all PROJECT=<id-del-proyecto> TAG=1.0.0
#
# Pasos sueltos: bootstrap · init · base · build · deploy · db · urls · plan · destroy

PROJECT ?=
REGION  ?= us-central1
TAG     ?= 1.0.0
TF_VERSION := 1.10.5

TF     := $(shell command -v terraform 2>/dev/null || echo $(HOME)/bin/terraform)
TFVARS := -var project_id=$(PROJECT) -var region=$(REGION) -var image_tag=$(TAG)
BUCKET := $(PROJECT)-tfstate

# Lo que debe existir antes de compilar las imágenes: registro, secretos, base y permisos.
BASE_TARGETS := -target=google_artifact_registry_repository.reto \
  -target=google_secret_manager_secret_version.s \
  -target=google_sql_user.endosos \
  -target=google_project_iam_member.build \
  -target=google_secret_manager_secret_iam_member.build_client

.PHONY: all check terraform bootstrap init base build deploy db urls plan destroy

all: bootstrap init base build deploy db urls

check:
	@test -n "$(PROJECT)" || (echo "Falta PROJECT. Ejemplo: make all PROJECT=mi-proyecto TAG=1.0.0" && exit 1)

# Instala Terraform en ~/bin si no está (binario oficial de HashiCorp, con verificación de checksum).
terraform:
	@if [ ! -x "$(TF)" ]; then \
	  echo "==> Instalando Terraform $(TF_VERSION) en ~/bin"; \
	  mkdir -p $(HOME)/bin && cd /tmp && \
	  curl -sSLO https://releases.hashicorp.com/terraform/$(TF_VERSION)/terraform_$(TF_VERSION)_linux_amd64.zip && \
	  curl -sSL https://releases.hashicorp.com/terraform/$(TF_VERSION)/terraform_$(TF_VERSION)_SHA256SUMS | grep linux_amd64.zip | sha256sum -c - && \
	  unzip -oq terraform_$(TF_VERSION)_linux_amd64.zip terraform -d $(HOME)/bin; \
	fi
	@$(TF) version | head -1

# Una sola vez por proyecto: APIs mínimas y bucket privado (con versiones) para el estado de Terraform.
bootstrap: check terraform
	gcloud config set project $(PROJECT)
	gcloud services enable cloudresourcemanager.googleapis.com serviceusage.googleapis.com storage.googleapis.com
	gcloud storage buckets describe gs://$(BUCKET) >/dev/null 2>&1 || \
	  gcloud storage buckets create gs://$(BUCKET) --location=$(REGION) --uniform-bucket-level-access --public-access-prevention
	gcloud storage buckets update gs://$(BUCKET) --versioning

init: check terraform
	$(TF) -chdir=infra init -input=false -reconfigure -backend-config=bucket=$(BUCKET)

# Primera vez: crea lo que necesitan las imágenes (Cloud SQL tarda unos 10 minutos).
base: check
	$(TF) -chdir=infra apply -input=false -auto-approve $(TFVARS) $(BASE_TARGETS)

# CI: pruebas + 4 imágenes con la versión TAG.
build: check
	gcloud builds submit --project $(PROJECT) --config cloudbuild.yaml --substitutions=_TAG=$(TAG),_REGION=$(REGION)

# CD: muestra el plan y pide confirmación antes de aplicar.
deploy: check
	$(TF) -chdir=infra apply $(TFVARS)

# Carga el esquema y las plantillas en la base (no hace nada si ya están).
db: check
	gcloud run jobs execute db-init --project $(PROJECT) --region $(REGION) --wait

urls: check
	@$(TF) -chdir=infra output

plan: check
	$(TF) -chdir=infra plan -input=false $(TFVARS)

# Borra todo lo que creó Terraform (primero quita la protección de la base).
destroy: check
	$(TF) -chdir=infra apply -input=false -auto-approve $(TFVARS) -var sql_deletion_protection=false -target=google_sql_database_instance.endosos
	$(TF) -chdir=infra destroy -input=false $(TFVARS) -var sql_deletion_protection=false

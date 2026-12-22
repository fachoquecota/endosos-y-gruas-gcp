# Job de Cloud Run que carga el esquema y las plantillas en Cloud SQL (solo si la base está vacía).
# Se compila desde la carpeta endosos-api:  docker build -f db-init/Dockerfile .
FROM postgres:16-alpine
COPY db/0*.sql /sql/
COPY db-init/init.sh /init.sh
ENTRYPOINT ["/bin/sh", "/init.sh"]

#!/bin/sh
# DATABASE_URL llega desde Secret Manager: postgres://usuario:clave@/base?host=/cloudsql/<conexión>
set -eu
YA=$(psql "$DATABASE_URL" -tAc "select count(*) from information_schema.tables where table_name = 'template'")
if [ "$YA" = "0" ]; then
  for f in /sql/0*.sql; do
    echo "Cargando $f"
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f "$f"
  done
  echo "Esquema y plantillas cargados."
else
  echo "La base ya tiene el esquema: no se vuelve a cargar."
fi

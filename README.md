# endosos-y-gruas-gcp

Reto técnico Interseguro · Technical Lead. Solución de los tres retos de la prueba:

| Reto | Qué es | Tecnología |
|---|---|---|
| **1 · Traductor de endosos** | API que convierte el JSON plano de las apps cliente en el JSON estructurado del core, usando plantillas guardadas en base de datos | Node 20 · TypeScript · Hapi · TypeORM · PostgreSQL |
| **2 · Rutas óptimas de grúas** | API que elige la base de grúas más cercana a un siniestro y devuelve la ruta más corta | Go 1.24 · Dijkstra |
| **Frontend** | Una web con una pestaña por reto para probar las dos APIs | React 19 · Vite · TypeScript |
| **3 · Préstamos sin duplicados** | Arquitectura TO BE que elimina los desembolsos duplicados | draw.io |

Todo se despliega en **Google Cloud** con **Terraform** y un pipeline de **Cloud Build**.

---

## Demo en línea

Ya hay una versión desplegada en Google Cloud (**versión 1.3.0**, proyecto `reto-interseguro-518423`, región us-central1), creada con el Terraform y el pipeline de este repositorio. Se puede probar sin instalar nada:

### 👉 https://frontend-ahpqijwk2a-uc.a.run.app

La web tiene una pestaña por reto. Cada pestaña trae ejemplos listos en un selector: el del PDF y los casos de error.

| API | URL | Endpoints |
|---|---|---|
| Reto 1 · endosos-api | https://endosos-api-ahpqijwk2a-uc.a.run.app | `GET /health` · `POST /v1/auth/token` · `POST /v1/endorse/translate` |
| Reto 2 · rutas-api | https://rutas-api-ahpqijwk2a-uc.a.run.app | `GET /health` · `POST /v1/auth/token` · `POST /v1/routes/optimal` |

- Las rutas `/v1/...` piden un JWT. Sin token responden **401**.
- La primera llamada puede tardar unos segundos, porque los servicios se apagan cuando nadie los usa.

---

## Los tres retos y cómo se resolvieron

### Reto 1 · Traductor de endosos

**El problema:** el core necesita un JSON estructurado y ordenado según reglas que cambian por producto y tipo de endoso, y las apps envían un JSON plano.

**La solución:** las reglas viven en la base de datos, no en el código.

- Una **plantilla** por producto y tipo de endoso define:
  - el esqueleto del JSON final (`base_structure`, con el orden exacto de las claves);
  - cada campo: de dónde sale, a dónde va, su valor por defecto y si es obligatorio;
  - los eventos y su orden.
- El servicio busca la plantilla, valida los obligatorios (**422** si faltan, **404** si no hay plantilla) y arma la salida con dos estrategias: campos raíz y `dynamicData`.
- **Agregar un producto nuevo es un `INSERT`, sin tocar código.** `db/03_nuevo_producto.sql` lo demuestra con VidaFree.
- **Hallazgo:** el esqueleto se guarda como `JSON` y no `JSONB`, porque JSONB reordena las claves y el core necesita el orden.
- **Resultado:** la salida es idéntica a la del PDF, incluido el orden de las claves.
- Capas (las que pide el enunciado), arquitectura hexagonal y SOLID: [reto 1 endosos-api/README.md](reto%201%20endosos-api/README.md).

### Reto 2 · Rutas óptimas de grúas

**El problema:** varias bases de grúas, un siniestro y una red de distritos con distancias. Hay que devolver la base más cercana y la ruta.

**La solución:**

- **Dijkstra multi-origen.** Todas las bases entran a la cola con distancia 0 y se hace **una sola pasada**: O((V+E) log V). El benchmark resuelve 10 000 distritos en unos 5,7 ms.
- Si hay empate, gana la base con nombre menor, para que la respuesta sea siempre la misma.
- Si ninguna base llega al siniestro, responde un error controlado: **422 UNREACHABLE**.
- El mapa por defecto está en `graph.json`, y cada solicitud puede traer su propio grafo.
- **Resultado:** la salida es idéntica a la del PDF (Miraflores → San Isidro, distancia 7).

**Extra (no lo pide el enunciado):** además de mostrar la respuesta JSON, la web dibuja el grafo y resalta en verde la ruta devuelta (`src/features/gruas/components/GraphView.tsx`).

- Arquitectura hexagonal (dominio, caso de uso y adaptadores) y SOLID: [reto 2 rutas-api/README.md](reto%202%20rutas-api/README.md).

### Reto 3 · Préstamos de renta particular sin desembolsos duplicados

**El problema:** el cliente espera en pantalla la respuesta síncrona de INARI. Cuando `admwr` tarda, el proxy corta con un **502**, pero `admwr` sigue y muchas veces desembolsa. El cliente reintenta y el préstamo sale dos veces.

**La causa raíz:** un flujo síncrono sin idempotencia. Un 502 significa «no sé qué pasó», no «falló».

**La solución, con cambios mínimos:** todo en GCP, un único componente nuevo y **sin tocar INARI, TAURO ni los SFTP**.

| # | Dónde | Cambio |
|---|---|---|
| 1 | Frontend | Clave de idempotencia por intento, botón bloqueado y estado «En proceso» |
| 2 | Backend | Guarda la solicitud y responde **202** al instante. El cliente ya no espera a INARI |
| 3 | portal-db | Índice único `(póliza, clave)` y una sola solicitud activa por póliza |
| 4 | **Cloud Tasks** (nuevo) | Nombre de tarea = clave (no se duplica), reintentos con espera y límite de envíos a INARI |
| 5 | Backend → admwr-api | Ante un 502, consulta si el préstamo ya existe **antes** de reintentar |

Como mejora opcional, si el equipo de INARI lo acepta, se puede guardar la clave en `admwr` con una restricción `UNIQUE`.

El diagrama está en [reto 3 arquitectura/](reto%203%20arquitectura/):
- `prestamos-renta-particular-v2.drawio` tiene dos páginas: **AS IS**, copia del enunciado, y **TO BE**, donde verde = nuevo y amarillo = cambia.
- Se abre en https://app.diagrams.net. También están los dos PNG.

---

## Estructura del repositorio

```
├── reto 1 endosos-api/      Reto 1 · API Node + Hapi + TypeORM
│   ├── src/                 routes · controllers · services · entities · repositories · models · mappers
│   ├── tests/               Jest (19 pruebas)
│   ├── db/                  esquema y plantillas (SQL)
│   └── db-init/             job que carga el esquema en Cloud SQL
├── reto 2 rutas-api/        Reto 2 · API Go
│   ├── cmd/server/          arranque (conecta las piezas)
│   ├── internal/            graph (dominio) · route (caso de uso) · httpapi · graphfile
│   └── graph.json           mapa de distritos por defecto
├── frontend reto 1 y 2/     Web React (una pestaña por reto)
├── reto 3 arquitectura/     draw.io AS IS / TO BE + imágenes
├── infra/                   Terraform: toda la infraestructura de Google Cloud
├── cloudbuild.yaml          Pipeline de CI: pruebas + imágenes Docker
└── Makefile                 Despliegue en un comando
```

Los nombres de las carpetas tienen espacios: en la terminal van entre comillas, por ejemplo `cd "reto 1 endosos-api"`.

---

## Instalación y despliegue en Google Cloud

### Servicios usados

| Servicio | Para qué |
|---|---|
| **Cloud Run** | Corre los 3 servicios (`endosos-api`, `rutas-api`, `frontend`) y el job `db-init`. Escala de 0 a 2 instancias |
| **Cloud SQL** | PostgreSQL 16 (`endosos-db`) con las plantillas del reto 1 |
| **Artifact Registry** | Guarda las imágenes Docker, con su versión |
| **Cloud Build** | Pipeline de CI: corre las pruebas y construye las imágenes |
| **Secret Manager** | Clave JWT, clave del cliente, contraseña y cadena de conexión de la base |
| **IAM** | Una cuenta de servicio por servicio, cada una con acceso solo a sus secretos |
| **Cloud Storage** | Bucket privado con el estado de Terraform |

```
Dockerfile ──► Cloud Build ──► Artifact Registry ──► Cloud Run
 (receta)    (pruebas + build)   (imágenes:TAG)      (las ejecuta)
                                                         ▲
                                Terraform ───────────────┘
                     (crea todo e indica qué versión usa cada servicio)
```

### Cómo se usa Terraform

Toda la infraestructura está declarada en `infra/`. Nada se crea a mano en la consola.

| Archivo | Qué declara |
|---|---|
| `main.tf` | APIs del proyecto, Artifact Registry, direcciones fijas y orígenes de CORS |
| `sql.tf` | Cloud SQL (db-f1-micro, HDD 10 GB), base y usuario, con protección contra borrado |
| `secrets.tf` | Claves generadas al azar y los 4 secretos de Secret Manager |
| `iam.tf` | Cuentas de servicio con permisos mínimos y acceso público a los servicios |
| `run.tf` | Los 3 servicios de Cloud Run y el job `db-init` |
| `outputs.tf` | URLs y conexión de Cloud SQL |

Decisiones:

- **Estado remoto:** el estado vive en un bucket privado (`<proyecto>-tfstate`) con versiones.
- **Secretos fuera del código:** Terraform los genera al azar. Cada servicio usa una versión fija de cada secreto, así que rotar una clave publica una revisión nueva.
- **Sin dependencias circulares:** el frontend se compila con las direcciones fijas de Cloud Run (`https://<servicio>-<número-de-proyecto>.<región>.run.app`), que se conocen antes de desplegar.
- **CORS:** las APIs aceptan llamadas solo desde el frontend.

### Pasos para publicarlo

**Requisitos:**

- Un proyecto de GCP con facturación vinculada (sirve el crédito gratuito de prueba).
- Ser **Owner** del proyecto (Terraform crea cuentas de servicio y permisos).
- **Cloud Shell**: ya trae `gcloud`, `git`, `make` y `curl`. Terraform lo instala el Makefile si falta.

**1. Abrir Cloud Shell** en https://console.cloud.google.com (botón `>_`) y clonar el repositorio:

```bash
git clone https://github.com/fachoquecota/endosos-y-gruas-gcp.git
cd endosos-y-gruas-gcp
```

**2. Desplegar todo con un comando** (reemplazar `<id-del-proyecto>`):

```bash
make all PROJECT=<id-del-proyecto> TAG=1.0.0
```

Tarda unos 20 minutos la primera vez (Cloud SQL tarda unos 10). Hacia el final, `terraform apply` muestra el plan y pide escribir **`yes`**.

**3. Abrir la web:** al terminar, `make urls` muestra las direcciones. Se abre la de `frontend_url` y se prueban los ejemplos de cada pestaña.

Qué hace `make all`, paso a paso (también se pueden correr sueltos):

| Paso | Qué hace |
|---|---|
| `make bootstrap` | Instala Terraform si falta (binario oficial, con checksum), activa las APIs mínimas y crea el bucket del estado |
| `make init` | `terraform init` con ese bucket |
| `make base` | Crea el registro de imágenes, Cloud SQL, los secretos y los permisos |
| `make build` | **CI** (Cloud Build): corre las pruebas (Jest y Go) y construye las 4 imágenes con la versión `TAG` |
| `make deploy` | **CD**: `terraform apply` con esa versión. Muestra el plan y pide `yes` |
| `make db` | Ejecuta el job `db-init`: carga el esquema y las plantillas. No hace nada si ya están |
| `make urls` | Muestra las URLs |

Otros comandos:

```bash
make build deploy PROJECT=<id> TAG=1.4.0   # publicar una versión nueva
make plan    PROJECT=<id> TAG=<versión>    # ver qué cambiaría, sin tocar nada
make destroy PROJECT=<id> TAG=<versión>    # borrar todo
```

**Pruebas:** corren en Cloud Build en cada `make build` (19 de Jest y 36 casos de Go). Si alguna falla, no se publica nada.

**Costo:** lo único que cobra mientras existe es Cloud SQL, unos S/ 1,50 al día. Lo demás entra en la capa gratuita.

### Seguridad

- **JWT (HS256):** emisor, audiencia y expiración se validan dentro del código de cada API.
- **Secretos:** ninguno está en el repositorio. En la nube los genera Terraform y viven en Secret Manager.
- **Cuentas de servicio:** cada servicio lee solo sus propios secretos.
- **CORS:** limitado a las direcciones del frontend.
- **Imagen de Go:** `distroless`, sin shell y con usuario no root.

---

## Guía de cambios: dónde tocar qué

| Quiero… | Archivo |
|---|---|
| **Agregar un producto o tipo de endoso** | Solo SQL, siguiendo el modelo de `reto 1 endosos-api/db/03_nuevo_producto.sql` |
| Cambiar los valores por defecto o el orden de los campos de una plantilla | Tabla `template_field` (columnas `default_value` y `sort_order`) |
| Cambiar cómo se arma el JSON del core | `reto 1 endosos-api/src/mappers/core.mapper.ts` |
| Agregar un tipo de sección nuevo en las plantillas | Una estrategia nueva en `src/mappers/strategies/`, registrada en `core.mapper.ts` |
| Cambiar qué campos son obligatorios en la entrada HTTP | `reto 1 endosos-api/src/routes/validation.ts` |
| Cambiar el mensaje o el código de un error del reto 1 | `src/entities/errors.ts` y `src/plugins/errors.plugin.ts` |
| Cambiar el mapa de distritos por defecto | `reto 2 rutas-api/graph.json` |
| Cambiar el algoritmo de rutas (desempate, etc.) | `reto 2 rutas-api/internal/graph/graph.go` |
| Cambiar las reglas de la solicitud de rutas | `reto 2 rutas-api/internal/route/service.go` |
| Cambiar el formato JSON o los códigos HTTP del reto 2 | `internal/httpapi/dto.go` y `internal/httpapi/errors.go` |
| Agregar un ejemplo en el selector de la web | `frontend reto 1 y 2/src/features/<reto>/<reto>.examples.ts` |
| Cambiar la URL de una API en la web | Variables `VITE_*` (`src/config/env.ts`) |
| Cambiar la posición de un distrito en el dibujo | `frontend reto 1 y 2/src/features/gruas/data/lima.ts` |
| Cambiar la memoria o el número de instancias en la nube | `infra/run.tf` |
| Cambiar el tamaño de la base en la nube | `infra/sql.tf` (o `-var sql_tier=…`) |
| Agregar un paso al pipeline (por ejemplo, un linter) | `cloudbuild.yaml` |

Cada carpeta tiene su propio `README.md` con el detalle de su arquitectura.

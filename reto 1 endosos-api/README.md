# endosos-api · Reto 1

API en Node 20 + TypeScript + Hapi que traduce el JSON plano de las apps cliente al JSON estructurado que consume el core. Usa plantillas guardadas en PostgreSQL (TypeORM).

| Endpoint | Qué hace |
|---|---|
| `GET /health` | Salud (sin token) |
| `POST /v1/auth/token` | Entrega un JWT a un cliente registrado |
| `POST /v1/endorse/translate` | Traduce un endoso (con JWT) |

## Arquitectura

### Capas: las que pide el enunciado

El PDF pide *«una estructura en capas, donde se empleen solo las necesarias»* y nombra cada capa. Las carpetas siguen esos nombres para que la correspondencia sea directa:

| Capa del PDF | Carpeta | Contenido |
|---|---|---|
| Routes | `src/routes/` | `v1.routes.ts` (todo cuelga de `/v1`) y `validation.ts` (esquemas Joi de entrada) |
| Controller | `src/controllers/` | Reciben la solicitud ya validada y llaman al servicio |
| Service | `src/services/` | `endorse.service.ts` (caso de uso traducir), `template-validator.ts` (campos obligatorios) y `auth.service.ts` (JWT) |
| Entity (DTO) | `src/entities/` | DTO de entrada y salida, la entidad `EndorsementTemplate` y los errores de negocio |
| Repository | `src/repositories/` | El puerto `TemplateRepository` y su adaptador `TypeOrmTemplateRepository` |
| Model | `src/models/` | Modelos TypeORM: producto, tipo de endoso, plantilla, campos y eventos |
| Mapper | `src/mappers/` | `template.mapper.ts` (Model → entidad) y `core.mapper.ts` (plantilla + JSON plano → JSON del core), con estrategias por sección |
| Test | `tests/` | Pruebas unitarias y de API (Jest) |
| Integration, Publisher | no aplican | El servicio no llama a APIs externas ni publica en colas, así que no se crearon («solo las necesarias») |

Además: `src/plugins/` (autenticación JWT y traducción de errores a HTTP), `src/config/` (variables de entorno), `src/server.ts` (arma Hapi) e `src/index.ts` (raíz de composición).

### Cómo se ve en hexagonal

Las capas del PDF se corresponden con puertos y adaptadores:

```
           adaptadores de entrada             núcleo (negocio)                adaptadores de salida
  HTTP ─► routes + controllers + plugins ─► services + mappers + entities ─► TemplateRepository (puerto)
                                                                                  ▲
                                                                  TypeOrmTemplateRepository + models
                                                                         (adaptador PostgreSQL)
```

- **El núcleo no conoce Hapi ni TypeORM.** `EndorseService` recibe un `TemplateRepository` (una interfaz) por constructor. `CoreMapper` es una función pura: no consulta la base ni sabe de HTTP.
- **Persistencia aislada.** Los Models de TypeORM no salen del repositorio: `template.mapper.ts` los convierte en la entidad `EndorsementTemplate`, con campos y eventos ya ordenados.
- **Una sola raíz de composición.** `index.ts` crea la conexión, el adaptador y el servidor, y conecta todo.
- **La prueba de que funciona:** los tests cambian PostgreSQL por un repositorio en memoria (`tests/fixtures/in-memory.repository.ts`) sin tocar el servicio.

### SOLID

| Principio | Dónde |
|---|---|
| **S** · Responsabilidad única | Validar entrada (Joi), validar contra la plantilla, traducir y persistir viven en piezas distintas |
| **O** · Abierto/cerrado | Un producto o tipo de endoso nuevo es solo datos (`db/03_nuevo_producto.sql`), sin cambiar código. Un tipo de sección nuevo se agrega como estrategia (`mappers/strategies/`) sin modificar `CoreMapper` |
| **L** · Sustitución de Liskov | Cualquier `TemplateRepository` (TypeORM o en memoria) sirve al servicio sin cambios |
| **I** · Segregación de interfaces | El puerto solo expone lo que el caso de uso necesita: `findActive(producto, tipoEndoso)` |
| **D** · Inversión de dependencias | El servicio depende de la abstracción `TemplateRepository`. La implementación concreta se inyecta en `index.ts` |

### DDD (en su justa medida)

- **Contexto acotado:** «endosos». El servicio tiene su propia base y su propio lenguaje: producto, tipo de endoso, plantilla, campo, evento.
- **Agregado:** la plantilla (`EndorsementTemplate`) se carga completa, con sus campos y eventos ordenados, y es la unidad con la que trabaja el caso de uso.
- No se agregaron objetos de valor ni eventos de dominio. En un traductor sin estado serían ceremonia sin beneficio.

## Comandos

```bash
npm ci
npm test          # 19 pruebas (Jest)
npm run test:cov  # con cobertura (100 % de líneas)
npm run build     # TypeScript → dist/
```

En local con todo lo necesario (base incluida): `docker compose up --build` desde la raíz.

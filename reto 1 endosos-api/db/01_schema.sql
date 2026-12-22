-- Modelo de plantillas dinámicas de endosos.
-- Un producto + tipo de endoso tiene UNA plantilla vigente (active = true) y puede tener versiones anteriores.

CREATE TABLE product (
  id    SERIAL PRIMARY KEY,
  code  VARCHAR(60)  NOT NULL UNIQUE,   -- valor que llega en "producto" (ej. Rumbo)
  name  VARCHAR(120) NOT NULL
);

CREATE TABLE endorsement_type (
  id    SERIAL PRIMARY KEY,
  code  VARCHAR(60)  NOT NULL UNIQUE,   -- valor que llega en "tipoEndoso" (ej. CambioFrecuencia)
  name  VARCHAR(120) NOT NULL
);

CREATE TABLE template (
  id                  SERIAL PRIMARY KEY,
  product_id          INT NOT NULL REFERENCES product(id),
  endorsement_type_id INT NOT NULL REFERENCES endorsement_type(id),
  version             INT NOT NULL DEFAULT 1,
  active              BOOLEAN NOT NULL DEFAULT TRUE,
  event_description   VARCHAR(80) NOT NULL,          -- eventEntity.description
  base_structure      JSON NOT NULL,                 -- esqueleto ordenado del JSON del core (JSON y no JSONB: JSONB reordena las claves)
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, endorsement_type_id, version)
);
-- Solo una plantilla vigente por producto + tipo de endoso
CREATE UNIQUE INDEX ux_template_active ON template (product_id, endorsement_type_id) WHERE active;

CREATE TABLE template_field (
  id            SERIAL PRIMARY KEY,
  template_id   INT NOT NULL REFERENCES template(id) ON DELETE CASCADE,
  section       VARCHAR(20) NOT NULL CHECK (section IN ('ROOT', 'DYNAMIC_DATA')),
  target        VARCHAR(200) NOT NULL,   -- ROOT: ruta en el JSON (a.b.0.c) · DYNAMIC_DATA: etiqueta
  source_field  VARCHAR(80),             -- campo del JSON plano; NULL = siempre el valor por defecto
  default_value VARCHAR(200),            -- valor si el campo no llega; NULL = sin valor por defecto
  required      BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order    INT NOT NULL,
  UNIQUE (template_id, section, sort_order)
);

CREATE TABLE template_event (
  id          SERIAL PRIMARY KEY,
  template_id INT NOT NULL REFERENCES template(id) ON DELETE CASCADE,
  description VARCHAR(80) NOT NULL,
  order_event INT NOT NULL,
  UNIQUE (template_id, order_event)
);

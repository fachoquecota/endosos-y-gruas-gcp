-- EXTENSIBILIDAD: un producto y tipo de endoso nuevos solo con datos, sin tocar ni desplegar código.
-- VidaFree + CambioDireccion (ejemplo ilustrativo)
INSERT INTO product (code, name) VALUES ('VidaFree', 'Vida Free');
INSERT INTO endorsement_type (code, name) VALUES ('CambioDireccion', 'Cambio de dirección');

INSERT INTO template (product_id, endorsement_type_id, version, active, event_description, base_structure)
SELECT p.id, e.id, 1, TRUE, 'SolicitarEndoso', '{
  "policyNumber": null,
  "idEnvio": null,
  "productEntity": { "description": null },
  "eventEntity": { "description": null, "dynamicData": [] },
  "eventAppliedEntities": [],
  "participationEntities": []
}'::json
FROM product p, endorsement_type e WHERE p.code = 'VidaFree' AND e.code = 'CambioDireccion';

INSERT INTO template_field (template_id, section, target, source_field, default_value, required, sort_order)
SELECT t.id, f.section, f.target, f.source_field, f.default_value, f.required, f.sort_order
FROM template t
JOIN product p ON p.id = t.product_id AND p.code = 'VidaFree'
JOIN endorsement_type e ON e.id = t.endorsement_type_id AND e.code = 'CambioDireccion'
CROSS JOIN (VALUES
  ('ROOT', 'policyNumber',              'policyNumber', NULL, TRUE, 1),
  ('ROOT', 'idEnvio',                   'idEnvio',      NULL, TRUE, 2),
  ('ROOT', 'productEntity.description', 'producto',     NULL, TRUE, 3),
  ('DYNAMIC_DATA', 'NumeroPolizaEndoso',  'policyNumber',   NULL,            TRUE,  1),
  ('DYNAMIC_DATA', 'TipoEndosoPol',       NULL,             'Endoso Simple', FALSE, 2),
  ('DYNAMIC_DATA', 'NuevaDireccion',      'direccion',      NULL,            TRUE,  3),
  ('DYNAMIC_DATA', 'Distrito',            'distrito',       'Lima',          FALSE, 4),
  ('DYNAMIC_DATA', 'ResponsableAtencion', NULL,             'Canal Digital', FALSE, 5),
  ('DYNAMIC_DATA', 'FechaSolicitud',      'fechaSolicitud', NULL,            TRUE,  6)
) AS f(section, target, source_field, default_value, required, sort_order);

INSERT INTO template_event (template_id, description, order_event)
SELECT t.id, ev.description, ev.order_event
FROM template t
JOIN product p ON p.id = t.product_id AND p.code = 'VidaFree'
JOIN endorsement_type e ON e.id = t.endorsement_type_id AND e.code = 'CambioDireccion'
CROSS JOIN (VALUES ('SolicitarEndoso', 1), ('ValidarDireccion', 2), ('AprobarEndoso', 3)) AS ev(description, order_event);

-- Plantilla del ejemplo del reto: Rumbo + CambioFrecuencia
INSERT INTO product (code, name) VALUES ('Rumbo', 'Rumbo');
INSERT INTO endorsement_type (code, name) VALUES ('CambioFrecuencia', 'Cambio de frecuencia de pago');

INSERT INTO template (product_id, endorsement_type_id, version, active, event_description, base_structure)
SELECT p.id, e.id, 1, TRUE, 'SolicitarEndoso', '{
  "policyNumber": null,
  "idEnvio": null,
  "financialPlansEntity": { "description": null },
  "currency": { "description": null },
  "productEntity": { "description": null },
  "eventEntity": { "description": null, "dynamicData": [] },
  "eventAppliedEntities": [],
  "riskUnitEntities": [
    {
      "insuranceObjectEntities": [
        { "insuranceObjectNumber": "1", "coverageEntities": [], "participationEntities": [] }
      ],
      "plansEntity": { "description": null },
      "riskUnitNumber": "1"
    }
  ],
  "participationEntities": []
}'::json
FROM product p, endorsement_type e WHERE p.code = 'Rumbo' AND e.code = 'CambioFrecuencia';

INSERT INTO template_field (template_id, section, target, source_field, default_value, required, sort_order)
SELECT t.id, f.section, f.target, f.source_field, f.default_value, f.required, f.sort_order
FROM template t
JOIN product p ON p.id = t.product_id AND p.code = 'Rumbo'
JOIN endorsement_type e ON e.id = t.endorsement_type_id AND e.code = 'CambioFrecuencia'
CROSS JOIN (VALUES
  ('ROOT', 'policyNumber',                                'policyNumber',   NULL, TRUE, 1),
  ('ROOT', 'idEnvio',                                     'idEnvio',        NULL, TRUE, 2),
  ('ROOT', 'financialPlansEntity.description',            'frecuencia',     NULL, TRUE, 3),
  ('ROOT', 'currency.description',                        'moneda',         'Nuevo Sol', FALSE, 4),
  ('ROOT', 'productEntity.description',                   'producto',       NULL, TRUE, 5),
  ('ROOT', 'riskUnitEntities.0.plansEntity.description',  'plan',           NULL, TRUE, 6),
  ('DYNAMIC_DATA', 'ProductosVida',          'producto',       NULL,            TRUE,  1),
  ('DYNAMIC_DATA', 'NombreUsuario',          'usuario',        NULL,            TRUE,  2),
  ('DYNAMIC_DATA', 'NumeroPolizaEndoso',     'policyNumber',   NULL,            TRUE,  3),
  ('DYNAMIC_DATA', 'TipoEndosoPol',          NULL,             'Endoso Simple', FALSE, 4),
  ('DYNAMIC_DATA', 'ResponsableAtencion',    NULL,             'SAC',           FALSE, 5),
  ('DYNAMIC_DATA', 'EndosoModifPrima',       NULL,             'Si',            FALSE, 6),
  ('DYNAMIC_DATA', 'InicioVigenciaEndoso',   NULL,             'Default',       FALSE, 7),
  ('DYNAMIC_DATA', 'TipoVigenciaEndoso',     NULL,             '',              FALSE, 8),
  ('DYNAMIC_DATA', 'EndososSimplesSACRumbo', NULL,             'TES008',        FALSE, 9),
  ('DYNAMIC_DATA', 'FechaSolicitud',         'fechaSolicitud', NULL,            TRUE,  10),
  ('DYNAMIC_DATA', 'FechaCliente',           'fechaCliente',   NULL,            TRUE,  11),
  ('DYNAMIC_DATA', 'FechaEfectiva',          'fechaEfectiva',  NULL,            TRUE,  12)
) AS f(section, target, source_field, default_value, required, sort_order);

INSERT INTO template_event (template_id, description, order_event)
SELECT t.id, ev.description, ev.order_event
FROM template t
JOIN product p ON p.id = t.product_id AND p.code = 'Rumbo'
JOIN endorsement_type e ON e.id = t.endorsement_type_id AND e.code = 'CambioFrecuencia'
CROSS JOIN (VALUES ('SolicitarEndoso', 1), ('AprobarEndoso', 2)) AS ev(description, order_event);

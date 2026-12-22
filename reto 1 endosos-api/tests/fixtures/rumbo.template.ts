import { EndorsementTemplate } from '../../src/entities/template.entity';

/** Mismo contenido que db/02_seed.sql (plantilla Rumbo + CambioFrecuencia). */
export const rumboTemplate: EndorsementTemplate = {
  id: 1,
  product: 'Rumbo',
  endorsementType: 'CambioFrecuencia',
  version: 1,
  eventDescription: 'SolicitarEndoso',
  baseStructure: {
    policyNumber: null,
    idEnvio: null,
    financialPlansEntity: { description: null },
    currency: { description: null },
    productEntity: { description: null },
    eventEntity: { description: null, dynamicData: [] },
    eventAppliedEntities: [],
    riskUnitEntities: [
      {
        insuranceObjectEntities: [{ insuranceObjectNumber: '1', coverageEntities: [], participationEntities: [] }],
        plansEntity: { description: null },
        riskUnitNumber: '1'
      }
    ],
    participationEntities: []
  },
  fields: [
    // desordenados a propósito: el mapper debe ordenar por sortOrder
    { section: 'DYNAMIC_DATA', target: 'FechaEfectiva', sourceField: 'fechaEfectiva', defaultValue: null, required: true, sortOrder: 12 },
    { section: 'ROOT', target: 'policyNumber', sourceField: 'policyNumber', defaultValue: null, required: true, sortOrder: 1 },
    { section: 'ROOT', target: 'idEnvio', sourceField: 'idEnvio', defaultValue: null, required: true, sortOrder: 2 },
    { section: 'ROOT', target: 'financialPlansEntity.description', sourceField: 'frecuencia', defaultValue: null, required: true, sortOrder: 3 },
    { section: 'ROOT', target: 'currency.description', sourceField: 'moneda', defaultValue: 'Nuevo Sol', required: false, sortOrder: 4 },
    { section: 'ROOT', target: 'productEntity.description', sourceField: 'producto', defaultValue: null, required: true, sortOrder: 5 },
    { section: 'ROOT', target: 'riskUnitEntities.0.plansEntity.description', sourceField: 'plan', defaultValue: null, required: true, sortOrder: 6 },
    { section: 'DYNAMIC_DATA', target: 'ProductosVida', sourceField: 'producto', defaultValue: null, required: true, sortOrder: 1 },
    { section: 'DYNAMIC_DATA', target: 'NombreUsuario', sourceField: 'usuario', defaultValue: null, required: true, sortOrder: 2 },
    { section: 'DYNAMIC_DATA', target: 'NumeroPolizaEndoso', sourceField: 'policyNumber', defaultValue: null, required: true, sortOrder: 3 },
    { section: 'DYNAMIC_DATA', target: 'TipoEndosoPol', sourceField: null, defaultValue: 'Endoso Simple', required: false, sortOrder: 4 },
    { section: 'DYNAMIC_DATA', target: 'ResponsableAtencion', sourceField: null, defaultValue: 'SAC', required: false, sortOrder: 5 },
    { section: 'DYNAMIC_DATA', target: 'EndosoModifPrima', sourceField: null, defaultValue: 'Si', required: false, sortOrder: 6 },
    { section: 'DYNAMIC_DATA', target: 'InicioVigenciaEndoso', sourceField: null, defaultValue: 'Default', required: false, sortOrder: 7 },
    { section: 'DYNAMIC_DATA', target: 'TipoVigenciaEndoso', sourceField: null, defaultValue: '', required: false, sortOrder: 8 },
    { section: 'DYNAMIC_DATA', target: 'EndososSimplesSACRumbo', sourceField: null, defaultValue: 'TES008', required: false, sortOrder: 9 },
    { section: 'DYNAMIC_DATA', target: 'FechaSolicitud', sourceField: 'fechaSolicitud', defaultValue: null, required: true, sortOrder: 10 },
    { section: 'DYNAMIC_DATA', target: 'FechaCliente', sourceField: 'fechaCliente', defaultValue: null, required: true, sortOrder: 11 }
  ],
  events: [
    { description: 'AprobarEndoso', orderEvent: 2 },
    { description: 'SolicitarEndoso', orderEvent: 1 }
  ]
};

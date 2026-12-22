import type { ExampleSet } from '@/shared/types/example';

/** Casos del reto 1: el ejemplo del PDF, un producto agregado solo con SQL y dos errores esperados. */
export const endosoExamples: ExampleSet = {
  pdf: {
    label: 'Ejemplo del PDF (Rumbo · CambioFrecuencia)',
    data: {
      policyNumber: '08200000049', idEnvio: 5984, frecuencia: 'Semestral', tipoEndoso: 'CambioFrecuencia',
      producto: 'Rumbo', plan: 'PlanRumbo', moneda: 'Nuevo Sol', usuario: 'interface.servicios',
      fechaSolicitud: '2025-08-27', fechaCliente: '2025-08-27', fechaEfectiva: '2025-09-01',
    },
  },
  nuevo: {
    label: 'Producto agregado solo con SQL (VidaFree · CambioDireccion)',
    data: {
      policyNumber: '07100000123', idEnvio: 6010, tipoEndoso: 'CambioDireccion', producto: 'VidaFree',
      direccion: 'Av. Arequipa 1234', fechaSolicitud: '2025-09-02',
    },
  },
  falta: {
    label: 'Faltan campos obligatorios (422)',
    data: {
      policyNumber: '08200000049', idEnvio: 5984, frecuencia: 'Semestral', tipoEndoso: 'CambioFrecuencia',
      producto: 'Rumbo', plan: 'PlanRumbo', usuario: 'interface.servicios', fechaSolicitud: '2025-08-27',
    },
  },
  sinPlantilla: {
    label: 'Producto sin plantilla (404)',
    data: { policyNumber: '09900000001', idEnvio: 7000, tipoEndoso: 'CambioFrecuencia', producto: 'RentaTotal' },
  },
};

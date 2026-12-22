/** Errores de negocio: el servicio no conoce HTTP; el plugin de errores los traduce a códigos. */
export class TemplateNotFoundError extends Error {
  constructor(readonly product: string, readonly endorsementType: string) {
    super(`No hay plantilla vigente para producto "${product}" y tipo de endoso "${endorsementType}"`);
    this.name = 'TemplateNotFoundError';
  }
}

export class MissingFieldsError extends Error {
  constructor(readonly missing: string[], readonly templateVersion: number) {
    super(`Faltan campos requeridos por la plantilla (v${templateVersion}): ${missing.join(', ')}`);
    this.name = 'MissingFieldsError';
  }
}

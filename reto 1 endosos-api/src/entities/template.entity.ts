/** Plantilla tal como la usa el negocio (independiente de TypeORM). */
export type FieldSection = 'ROOT' | 'DYNAMIC_DATA';

export interface FieldRule {
  section: FieldSection;
  /** ROOT: ruta en el JSON final (a.b.0.c). DYNAMIC_DATA: etiqueta. */
  target: string;
  sourceField: string | null;
  defaultValue: string | null;
  required: boolean;
  sortOrder: number;
}

export interface EventRule {
  description: string;
  orderEvent: number;
}

export interface EndorsementTemplate {
  id: number;
  product: string;
  endorsementType: string;
  version: number;
  eventDescription: string;
  baseStructure: Record<string, unknown>;
  fields: FieldRule[];
  events: EventRule[];
}

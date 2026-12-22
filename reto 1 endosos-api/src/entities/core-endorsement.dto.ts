/** Partes del JSON del core que arma el traductor; el resto viene del esqueleto de la plantilla. */
export interface DynamicDataItem {
  etiqueta: string;
  value: string;
}

export interface EventAppliedEntity {
  description: string;
  orderEvent: number;
}

export type CoreEndorsementDto = Record<string, unknown> & {
  eventEntity: { description: string; dynamicData: DynamicDataItem[] };
  eventAppliedEntities: EventAppliedEntity[];
};

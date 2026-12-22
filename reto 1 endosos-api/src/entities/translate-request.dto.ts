/** JSON plano que envían las aplicaciones cliente. Solo producto y tipoEndoso son fijos: el resto lo decide la plantilla. */
export type FlatValue = string | number | boolean;

export interface TranslateRequestDto {
  producto: string;
  tipoEndoso: string;
  [field: string]: FlatValue;
}

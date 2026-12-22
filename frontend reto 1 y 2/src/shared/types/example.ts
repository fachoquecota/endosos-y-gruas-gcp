/** Ejemplo precargado en el selector de un panel: etiqueta y JSON de entrada. */
export interface Example<T = object> {
  label: string;
  data: T;
}

export type ExampleSet<T = object> = Record<string, Example<T>>;

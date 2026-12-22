import { FieldRule } from '../entities/template.entity';
import { FlatValue, TranslateRequestDto } from '../entities/translate-request.dto';

export function hasValue(dto: TranslateRequestDto, field: string | null): field is string {
  if (!field) return false;
  const value = dto[field];
  return value !== undefined && value !== null && value !== '';
}

/** Valor del campo plano si llegó; si no, el valor por defecto de la plantilla. */
export function resolveValue(rule: FieldRule, dto: TranslateRequestDto): FlatValue | null {
  return hasValue(dto, rule.sourceField) ? dto[rule.sourceField] : rule.defaultValue;
}

/** Escribe en una ruta tipo "riskUnitEntities.0.plansEntity.description", creando lo que falte. */
export function setPath(target: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.');
  let node: any = target;
  keys.slice(0, -1).forEach((key, i) => {
    if (node[key] === undefined || node[key] === null) node[key] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    node = node[key];
  });
  node[keys[keys.length - 1]] = value;
}

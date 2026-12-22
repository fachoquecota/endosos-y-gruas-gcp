import { EndorsementTemplate } from '../entities/template.entity';
import { TranslateRequestDto } from '../entities/translate-request.dto';
import { hasValue } from '../mappers/value';

/** Campos que la plantilla exige y que no llegaron ni tienen valor por defecto. */
export function findMissingFields(template: EndorsementTemplate, dto: TranslateRequestDto): string[] {
  const missing = template.fields
    .filter((rule) => rule.required && rule.defaultValue === null && !hasValue(dto, rule.sourceField))
    .map((rule) => rule.sourceField ?? rule.target);
  return [...new Set(missing)];
}

import { DynamicDataItem } from '../../entities/core-endorsement.dto';
import { FieldRule } from '../../entities/template.entity';
import { TranslateRequestDto } from '../../entities/translate-request.dto';
import { resolveValue } from '../value';
import { SectionStrategy } from './section.strategy';

/** DYNAMIC_DATA: arma la lista { etiqueta, value } en el orden de la plantilla. */
export class DynamicDataStrategy implements SectionStrategy {
  readonly section = 'DYNAMIC_DATA' as const;

  apply(output: Record<string, any>, rules: FieldRule[], dto: TranslateRequestDto): void {
    output.eventEntity ??= {};
    output.eventEntity.dynamicData = rules.map<DynamicDataItem>((rule) => ({
      etiqueta: rule.target,
      value: String(resolveValue(rule, dto) ?? '')
    }));
  }
}

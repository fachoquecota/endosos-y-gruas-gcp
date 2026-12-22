import { FieldRule } from '../../entities/template.entity';
import { TranslateRequestDto } from '../../entities/translate-request.dto';
import { resolveValue, setPath } from '../value';
import { SectionStrategy } from './section.strategy';

/** ROOT: lleva un campo plano a una ruta del JSON del core (frecuencia → financialPlansEntity.description). */
export class RootFieldStrategy implements SectionStrategy {
  readonly section = 'ROOT' as const;

  apply(output: Record<string, any>, rules: FieldRule[], dto: TranslateRequestDto): void {
    rules.forEach((rule) => setPath(output, rule.target, resolveValue(rule, dto)));
  }
}

import { FieldRule, FieldSection } from '../../entities/template.entity';
import { TranslateRequestDto } from '../../entities/translate-request.dto';

/** Cada sección de la plantilla sabe aplicarse sola (abierto a extensión, cerrado a modificación). */
export interface SectionStrategy {
  readonly section: FieldSection;
  apply(output: Record<string, any>, rules: FieldRule[], dto: TranslateRequestDto): void;
}

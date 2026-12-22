import { CoreEndorsementDto } from '../entities/core-endorsement.dto';
import { EndorsementTemplate } from '../entities/template.entity';
import { TranslateRequestDto } from '../entities/translate-request.dto';
import { DynamicDataStrategy } from './strategies/dynamic-data.strategy';
import { RootFieldStrategy } from './strategies/root-field.strategy';
import { SectionStrategy } from './strategies/section.strategy';

const DEFAULT_STRATEGIES: SectionStrategy[] = [new RootFieldStrategy(), new DynamicDataStrategy()];

/**
 * JSON plano + plantilla → JSON del core. Función pura: no consulta BD ni conoce HTTP.
 * El orden de las claves lo da base_structure; el de las listas, sort_order / order_event.
 */
export class CoreMapper {
  constructor(private readonly strategies: SectionStrategy[] = DEFAULT_STRATEGIES) {}

  build(template: EndorsementTemplate, dto: TranslateRequestDto): CoreEndorsementDto {
    const output: Record<string, any> = structuredClone(template.baseStructure);

    output.eventEntity = { ...(output.eventEntity ?? {}), description: template.eventDescription };
    for (const strategy of this.strategies) {
      const rules = template.fields
        .filter((f) => f.section === strategy.section)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      strategy.apply(output, rules, dto);
    }
    output.eventAppliedEntities = [...template.events]
      .sort((a, b) => a.orderEvent - b.orderEvent)
      .map(({ description, orderEvent }) => ({ description, orderEvent }));

    return output as CoreEndorsementDto;
  }
}

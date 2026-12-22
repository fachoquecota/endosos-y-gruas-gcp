import { EndorsementTemplate } from '../../src/entities/template.entity';
import { TemplateRepository } from '../../src/repositories/template.repository';

export class InMemoryTemplateRepository implements TemplateRepository {
  constructor(private readonly templates: EndorsementTemplate[]) {}
  async findActive(product: string, endorsementType: string) {
    return this.templates.find((t) => t.product === product && t.endorsementType === endorsementType) ?? null;
  }
}

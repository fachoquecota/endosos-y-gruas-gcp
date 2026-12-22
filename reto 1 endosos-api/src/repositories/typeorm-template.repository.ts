import { DataSource, Repository } from 'typeorm';
import { EndorsementTemplate } from '../entities/template.entity';
import { toTemplateEntity } from '../mappers/template.mapper';
import { TemplateModel } from '../models';
import { TemplateRepository } from './template.repository';

export class TypeOrmTemplateRepository implements TemplateRepository {
  private readonly repo: Repository<TemplateModel>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(TemplateModel);
  }

  async findActive(product: string, endorsementType: string): Promise<EndorsementTemplate | null> {
    const model = await this.repo.findOne({
      where: { active: true, product: { code: product }, endorsementType: { code: endorsementType } },
      relations: { product: true, endorsementType: true, fields: true, events: true }
    });
    return model ? toTemplateEntity(model) : null;
  }
}

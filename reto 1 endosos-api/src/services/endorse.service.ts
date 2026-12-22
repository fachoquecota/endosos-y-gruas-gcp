import { CoreEndorsementDto } from '../entities/core-endorsement.dto';
import { MissingFieldsError, TemplateNotFoundError } from '../entities/errors';
import { TranslateRequestDto } from '../entities/translate-request.dto';
import { CoreMapper } from '../mappers/core.mapper';
import { TemplateRepository } from '../repositories/template.repository';
import { findMissingFields } from './template-validator';

export class EndorseService {
  constructor(
    private readonly templates: TemplateRepository,
    private readonly mapper: CoreMapper = new CoreMapper()
  ) {}

  async translate(dto: TranslateRequestDto): Promise<CoreEndorsementDto> {
    const template = await this.templates.findActive(dto.producto, dto.tipoEndoso);
    if (!template) throw new TemplateNotFoundError(dto.producto, dto.tipoEndoso);

    const missing = findMissingFields(template, dto);
    if (missing.length) throw new MissingFieldsError(missing, template.version);

    return this.mapper.build(template, dto);
  }
}

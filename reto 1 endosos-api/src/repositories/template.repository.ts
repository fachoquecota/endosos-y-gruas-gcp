import { EndorsementTemplate } from '../entities/template.entity';

/** Puerto de acceso a plantillas: el servicio depende de esta interfaz, no de TypeORM (inversión de dependencias). */
export interface TemplateRepository {
  findActive(product: string, endorsementType: string): Promise<EndorsementTemplate | null>;
}

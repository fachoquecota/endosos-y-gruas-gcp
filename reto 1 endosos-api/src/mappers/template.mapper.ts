import { EndorsementTemplate } from '../entities/template.entity';
import { TemplateModel } from '../models';

/** Model (persistencia) → entidad de negocio. Deja los campos y eventos ya ordenados. */
export function toTemplateEntity(model: TemplateModel): EndorsementTemplate {
  return {
    id: model.id,
    product: model.product.code,
    endorsementType: model.endorsementType.code,
    version: model.version,
    eventDescription: model.eventDescription,
    baseStructure: model.baseStructure,
    fields: [...model.fields]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(({ section, target, sourceField, defaultValue, required, sortOrder }) => ({
        section, target, sourceField, defaultValue, required, sortOrder
      })),
    events: [...model.events]
      .sort((a, b) => a.orderEvent - b.orderEvent)
      .map(({ description, orderEvent }) => ({ description, orderEvent }))
  };
}

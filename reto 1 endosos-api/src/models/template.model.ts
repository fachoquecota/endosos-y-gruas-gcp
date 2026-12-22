import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { EndorsementTypeModel } from './endorsement-type.model';
import { ProductModel } from './product.model';
import { TemplateEventModel } from './template-event.model';
import { TemplateFieldModel } from './template-field.model';

@Entity({ name: 'template' })
export class TemplateModel {
  @PrimaryGeneratedColumn({ type: 'int' }) id: number;

  @ManyToOne(() => ProductModel)
  @JoinColumn({ name: 'product_id' })
  product: ProductModel;

  @ManyToOne(() => EndorsementTypeModel)
  @JoinColumn({ name: 'endorsement_type_id' })
  endorsementType: EndorsementTypeModel;

  @Column({ type: 'int' }) version: number;
  @Column({ type: 'boolean' }) active: boolean;
  @Column({ name: 'event_description', type: 'varchar' }) eventDescription: string;
  @Column({ name: 'base_structure', type: 'json' }) baseStructure: Record<string, unknown>;

  @OneToMany(() => TemplateFieldModel, (f) => f.template) fields: TemplateFieldModel[];
  @OneToMany(() => TemplateEventModel, (e) => e.template) events: TemplateEventModel[];
}

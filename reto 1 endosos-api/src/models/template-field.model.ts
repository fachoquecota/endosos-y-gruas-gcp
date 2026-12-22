import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { FieldSection } from '../entities/template.entity';
import { TemplateModel } from './template.model';

@Entity({ name: 'template_field' })
export class TemplateFieldModel {
  @PrimaryGeneratedColumn({ type: 'int' }) id: number;

  @ManyToOne(() => TemplateModel, (t) => t.fields)
  @JoinColumn({ name: 'template_id' })
  template: TemplateModel;

  @Column({ type: 'varchar' }) section: FieldSection;
  @Column({ type: 'varchar' }) target: string;
  @Column({ name: 'source_field', type: 'varchar', nullable: true }) sourceField: string | null;
  @Column({ name: 'default_value', type: 'varchar', nullable: true }) defaultValue: string | null;
  @Column({ type: 'boolean' }) required: boolean;
  @Column({ name: 'sort_order', type: 'int' }) sortOrder: number;
}

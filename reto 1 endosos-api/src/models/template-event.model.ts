import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { TemplateModel } from './template.model';

@Entity({ name: 'template_event' })
export class TemplateEventModel {
  @PrimaryGeneratedColumn({ type: 'int' }) id: number;

  @ManyToOne(() => TemplateModel, (t) => t.events)
  @JoinColumn({ name: 'template_id' })
  template: TemplateModel;

  @Column({ type: 'varchar' }) description: string;
  @Column({ name: 'order_event', type: 'int' }) orderEvent: number;
}

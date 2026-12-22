import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'endorsement_type' })
export class EndorsementTypeModel {
  @PrimaryGeneratedColumn({ type: 'int' }) id: number;
  @Column({ type: 'varchar' }) code: string;
  @Column({ type: 'varchar' }) name: string;
}

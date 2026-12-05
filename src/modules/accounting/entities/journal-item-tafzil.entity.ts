import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, Unique } from 'typeorm';

@Entity('journal_item_tafzils')
@Unique(['journal_item_id', 'tafzil_id'])
export class JournalItemTafzil {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'journal_item_id' })
  journal_item_id: string;

  @Column({ name: 'tafzil_id' })
  tafzil_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;
}
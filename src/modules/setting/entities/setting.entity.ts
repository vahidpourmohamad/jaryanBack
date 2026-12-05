import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';


@Entity('settings')
@Unique(['company_id', 'user_id', 'key']) // یکتایی ترکیبی
export class Setting {
@PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  company_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  user_id: string | null;

  @Column({ type: 'varchar', length: 255 })
  key: string;

  @Column({ type: 'jsonb', default: {} })
  value: any;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  @Column({ type: 'uuid', nullable: true })
  created_by: string | null;

  @Column({ type: 'uuid', nullable: true })
  updated_by: string | null;

}
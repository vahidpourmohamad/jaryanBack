import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';

@Entity('tafzils')
export class Tafzil {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tafzil_type_id' })
  tafzil_type_id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ name: 'parent_id', nullable: true })
  parent_id: string;

  @Column({ nullable: true })
  level: number;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @Column({ name: 'is_enabled', default: true })
  is_enabled: boolean;

  @Column({ nullable: true })
  notes: string;

  // @ManyToOne('TafzilType', 'tafzils')
  // tafzilType: any;

  // @ManyToOne('Tafzil', 'children')
  // parent: any;

  // @OneToMany('Tafzil', 'parent')
  // children: any[];
}
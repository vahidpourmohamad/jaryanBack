// src/modules/global-catalog/entities/brand.entity.ts

import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

/** برند محصول. */
@Entity({ name: 'brands' })
export class Brand {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ name: 'name_normalized', type: 'varchar', length: 200, unique: true })
  name_normalized: string;

  @Column({ type: 'varchar', length: 16, default: 'auto' })
  source: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;
}
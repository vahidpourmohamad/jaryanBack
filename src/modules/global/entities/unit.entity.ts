// src/modules/global-catalog/entities/unit.entity.ts

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

/** واحد اندازه‌گیری (g, kg, ml, ...). */
@Entity({ name: 'units' })
export class Unit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 16, unique: true })
  code: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;
}
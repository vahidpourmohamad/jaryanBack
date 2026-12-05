// src/modules/rbac/entities/user-role.entity.ts
import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Generated,
} from 'typeorm';

import { Role } from './role.entity';
import { User } from 'src/modules/users/user.entity';
import { Company } from 'src/modules/companies/company.entity';


@Entity('user_roles')
export class UserRole {
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  user_id: string;

  @PrimaryColumn({ name: 'role_id', type: 'uuid' })
  role_id: string;

  @PrimaryColumn({ name: 'company_id', type: 'uuid' })
  company_id: string;

  // ستون id اضافی که در جدول وجود دارد (با مقدار پیش‌فرض gen_random_uuid)
  @Column({ name: 'id', type: 'uuid', default: () => 'gen_random_uuid()' })
  @Generated('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  created_by: string;

  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  is_enabled: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;
}
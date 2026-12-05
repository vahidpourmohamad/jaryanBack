// src/modules/rbac/entities/role-permission.entity.ts
import {
  Entity,
  PrimaryColumn,
  CreateDateColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Role } from './role.entity';
import { Permission } from './permission.entity';

@Entity('role_permissions')
export class RolePermission {
  @PrimaryColumn({ name: 'role_id', type: 'uuid' })
  role_id: string;

  @PrimaryColumn({ name: 'permission_id', type: 'uuid' })
  permission_id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  created_by: string;

  @ManyToOne(() => Role, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => Permission, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'permission_id' })
  permission: Permission;
}
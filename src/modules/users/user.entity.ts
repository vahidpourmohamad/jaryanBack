import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  password_hash: string;

  @Column({ nullable: true })
  phone: string;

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
  // در کلاس User، بعد از notes اضافه کن:

@Column({ name: 'user_type', type: 'varchar', length: 20, default: 'company' })
user_type: 'company' | 'distributor' | 'platform_admin';

@Column({ name: 'global_distributor_id', type: 'uuid', nullable: true })
global_distributor_id: string;

  @OneToMany('UserRole', 'user')
  userRoles: any[];
}
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  tafzil_code : string;
  @Column({ nullable: true })
  location: string;

    @Column({ name: 'tafzil_id', nullable: true })
  tafzil_id: string;


  @Column({ name: 'manager_id', nullable: true })
  manager_id: string;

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

    @Column({ name: 'is_sellable', default: true })
  is_sellable: boolean;

  @Column({ nullable: true })
  notes: string;

  @OneToMany('InventoryTransaction', 'warehouse')
  transactions: any[];
  
   @ManyToOne('Tafzil')
    @JoinColumn({ name: 'tafzil_id' })
    tafzil: any;

}
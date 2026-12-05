import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';

@Entity('product_categories')
export class ProductCategory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  company_id: string;

  @Column({name:'name'})
  name: string;

  @Column({ name:'code',nullable: true })
  code: string;

 @Column({ name: 'parent_id', nullable: true })
  parent_id: string; 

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

  @Column({name:'notes', nullable: true })
  notes: string;

  // @ManyToOne(() => ProductCategory, category => category.children)
  // parent: ProductCategory;

  @OneToMany(() => ProductCategory, category => category.parent_id)
  children: ProductCategory[];

  @OneToMany('Product', 'category')
  products: any[];
}
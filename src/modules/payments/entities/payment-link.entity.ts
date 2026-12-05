import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';

@Entity('payment_links')
@Unique(['original_payment_id', 'new_payment_id'])
export class PaymentLink {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'original_payment_id' })
  original_payment_id: string;

  @Column({ name: 'new_payment_id' })
  new_payment_id: string;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @CreateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ nullable: true })
  notes: string;

  // Relations
  @ManyToOne('Payment')
  @JoinColumn({ name: 'original_payment_id' })
  originalPayment: any;

  @ManyToOne('Payment')
  @JoinColumn({ name: 'new_payment_id' })
  newPayment: any;

  @ManyToOne('User')
  @JoinColumn({ name: 'updated_by' })
  updatedBy: any;
}
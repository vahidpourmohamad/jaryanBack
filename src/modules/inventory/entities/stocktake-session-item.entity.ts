import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { StocktakeSession } from './stocktake-session.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('stocktake_session_items')
export class StocktakeSessionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  session_id: string;

  @ManyToOne(() => StocktakeSession, (session) => session.items)
  @JoinColumn({ name: 'session_id' })
  session: StocktakeSession;

  @Column({ type: 'uuid' })
  product_id: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ type: 'decimal', precision: 18, scale: 4, default: 0 })
  system_quantity: number;

  @Column({ type: 'decimal', precision: 18, scale: 4, nullable: true })
  counted_quantity: number;

  @Column({ type: 'boolean', default: false })
  is_skipped: boolean;

  @Column({ type: 'boolean', default: false })
  is_not_found: boolean;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ type: 'text', nullable: true })
  location: string;

  @Column({ type: 'bigint', default: 0 })
unit_cost: number;
  @Column({ type: 'text', nullable: true })
  image_url: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}
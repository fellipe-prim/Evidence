import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Card } from '../../cards/entities/card.entity';

@Entity('detectives')
@Unique('uq_detectives_slug', ['slug'])
@Unique('uq_detectives_start_pos', ['startPosX', 'startPosY'])
export class Detective {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  slug: string;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  description: string;

  @Column({ type: 'varchar', length: 7 })
  color: string;

  @Column({ name: 'start_place_card_id', type: 'int' })
  startPlaceCardId: number;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'start_place_card_id' })
  startPlace: Relation<Card>;

  @Column({ name: 'start_pos_x', type: 'int' })
  startPosX: number;

  @Column({ name: 'start_pos_y', type: 'int' })
  startPosY: number;
}

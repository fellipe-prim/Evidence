import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { CardType } from '../enums/card-type.enum';

@Entity('cards')
@Unique('uq_cards_name_type', ['name', 'type'])
@Unique('uq_cards_slug', ['slug'])
export class Card {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  slug: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'enum', enum: CardType, enumName: 'card_type' })
  type: CardType;

  @Column({ type: 'varchar', length: 7, nullable: true })
  color: string | null;
}

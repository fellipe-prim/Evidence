import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { Card } from '../../cards/entities/card.entity';
import { Game } from './game.entity';

@Entity('game_solutions')
export class GameSolution {
  @PrimaryColumn({ name: 'game_id', type: 'int' })
  gameId: number;

  @OneToOne(() => Game, (game) => game.solution, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Relation<Game>;

  @Column({ name: 'suspect_card_id', type: 'int' })
  suspectCardId: number;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'suspect_card_id' })
  suspectCard: Relation<Card>;

  @Column({ name: 'weapon_card_id', type: 'int' })
  weaponCardId: number;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'weapon_card_id' })
  weaponCard: Relation<Card>;

  @Column({ name: 'place_card_id', type: 'int' })
  placeCardId: number;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'place_card_id' })
  placeCard: Relation<Card>;
}

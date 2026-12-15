import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Card } from '../../cards/entities/card.entity';
import { Game } from './game.entity';
import { GamePlayer } from './game-player.entity';

@Entity('player_hands')
@Unique('uq_card_per_game', ['gameId', 'cardId'])
export class PlayerHand {
  @PrimaryColumn({ name: 'game_player_id', type: 'int' })
  gamePlayerId: number;

  @PrimaryColumn({ name: 'card_id', type: 'int' })
  cardId: number;

  @Column({ name: 'game_id', type: 'int' })
  gameId: number;

  @ManyToOne(() => Game, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Relation<Game>;

  @ManyToOne(() => GamePlayer, (player) => player.hand, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'game_player_id' })
  gamePlayer: Relation<GamePlayer>;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'card_id' })
  card: Relation<Card>;
}

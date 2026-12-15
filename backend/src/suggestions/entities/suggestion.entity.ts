import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Card } from '../../cards/entities/card.entity';
import { Game } from '../../games/entities/game.entity';
import { GamePlayer } from '../../games/entities/game-player.entity';
import { SuggestionResponse } from './suggestion-response.entity';

@Entity('suggestions')
@Index('ix_suggestions_game_turn', ['gameId', 'turnNumber'])
export class Suggestion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'game_id', type: 'int' })
  gameId: number;

  @ManyToOne(() => Game, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Relation<Game>;

  @Column({ name: 'game_player_id', type: 'int' })
  gamePlayerId: number;

  @ManyToOne(() => GamePlayer, { nullable: false })
  @JoinColumn({ name: 'game_player_id' })
  gamePlayer: Relation<GamePlayer>;

  @Column({ name: 'turn_number', type: 'int' })
  turnNumber: number;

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

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => SuggestionResponse, (response) => response.suggestion)
  responses: Relation<SuggestionResponse[]>;
}

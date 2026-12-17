import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Card } from '../../cards/entities/card.entity';
import { Detective } from '../../detectives/entities/detective.entity';
import { Game } from './game.entity';
import { PlayerHand } from './player-hand.entity';
import { User } from '../../users/entities/user.entity';

@Entity('game_players')
@Unique('uq_player_user', ['gameId', 'userId'])
@Unique('uq_player_detective', ['gameId', 'detectiveId'])
@Unique('uq_player_turn', ['gameId', 'turnOrder'])
export class GamePlayer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'game_id', type: 'int' })
  gameId: number;

  @ManyToOne(() => Game, (game) => game.players, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'game_id' })
  game: Relation<Game>;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  @Column({ name: 'detective_id', type: 'int' })
  detectiveId: number;

  @ManyToOne(() => Detective, { nullable: false })
  @JoinColumn({ name: 'detective_id' })
  detective: Relation<Detective>;

  @Column({ name: 'turn_order', type: 'int' })
  turnOrder: number;

  @Column({ name: 'current_place_card_id', type: 'int', nullable: true })
  currentPlaceCardId: number | null;

  @ManyToOne(() => Card, { nullable: true })
  @JoinColumn({ name: 'current_place_card_id' })
  currentPlaceCard: Relation<Card> | null;

  @Column({ name: 'pos_x', type: 'int', nullable: true })
  posX: number | null;

  @Column({ name: 'pos_y', type: 'int', nullable: true })
  posY: number | null;

  @Column({ name: 'is_eliminated', type: 'boolean', default: false })
  isEliminated: boolean;

  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true })
  lastSeenAt: Date | null;

  @Column({ name: 'left_at', type: 'timestamptz', nullable: true })
  leftAt: Date | null;

  @CreateDateColumn({ name: 'joined_at', type: 'timestamptz' })
  joinedAt: Date;

  @OneToMany(() => PlayerHand, (hand) => hand.gamePlayer)
  hand: Relation<PlayerHand[]>;
}

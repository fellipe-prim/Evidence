import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { GameEventType } from '../enums/game-event-type.enum';
import type { GameEventPayload } from '../events/game-event-payload';
import { Game } from './game.entity';
import { GamePlayer } from './game-player.entity';

@Entity('game_events')
@Index('idx_game_events_game', ['gameId', 'id'])
export class GameEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'game_id', type: 'int' })
  gameId: number;

  @ManyToOne(() => Game, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_id' })
  game: Relation<Game>;

  @Column({ name: 'turn_number', type: 'int' })
  turnNumber: number;

  @Column({
    type: 'enum',
    enum: GameEventType,
    enumName: 'game_event_type',
  })
  type: GameEventType;

  @Column({ name: 'actor_player_id', type: 'int', nullable: true })
  actorPlayerId: number | null;

  @ManyToOne(() => GamePlayer, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'actor_player_id' })
  actorPlayer: Relation<GamePlayer> | null;

  @Column({ type: 'jsonb', default: {} })
  payload: GameEventPayload;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

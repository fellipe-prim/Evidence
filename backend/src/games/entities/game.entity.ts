import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { GameStatus } from '../enums/game-status.enum';
import { TurnPhase } from '../enums/turn-phase.enum';
import { GamePlayer } from './game-player.entity';
import { GameSolution } from './game-solution.entity';
import { User } from '../../users/entities/user.entity';

@Entity('games')
@Unique('uq_games_code', ['code'])
export class Game {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 8 })
  code: string;

  @Column({
    type: 'enum',
    enum: GameStatus,
    enumName: 'game_status',
    default: GameStatus.Waiting,
  })
  status: GameStatus;

  @Column({ name: 'host_user_id', type: 'int' })
  hostUserId: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'host_user_id' })
  hostUser: Relation<User>;

  @Column({ name: 'max_players', type: 'int', default: 6 })
  maxPlayers: number;

  @Column({ name: 'current_turn_number', type: 'int', default: 0 })
  currentTurnNumber: number;

  @Column({ name: 'current_turn_player_id', type: 'int', nullable: true })
  currentTurnPlayerId: number | null;

  @ManyToOne(() => GamePlayer, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'current_turn_player_id' })
  currentTurnPlayer: Relation<GamePlayer> | null;

  @Column({
    name: 'turn_phase',
    type: 'enum',
    enum: TurnPhase,
    enumName: 'turn_phase',
    default: TurnPhase.Rolling,
  })
  turnPhase: TurnPhase;

  @Column({ name: 'dice_value', type: 'int', nullable: true })
  diceValue: number | null;

  @Column({ name: 'pending_responder_player_id', type: 'int', nullable: true })
  pendingResponderPlayerId: number | null;

  @ManyToOne(() => GamePlayer, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'pending_responder_player_id' })
  pendingResponderPlayer: Relation<GamePlayer> | null;

  @Column({ name: 'winner_player_id', type: 'int', nullable: true })
  winnerPlayerId: number | null;

  @ManyToOne(() => GamePlayer, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'winner_player_id' })
  winnerPlayer: Relation<GamePlayer> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @OneToMany(() => GamePlayer, (player) => player.game)
  players: Relation<GamePlayer[]>;

  @OneToOne(() => GameSolution, (solution) => solution.game)
  solution: Relation<GameSolution>;
}

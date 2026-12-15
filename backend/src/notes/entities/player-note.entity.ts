import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { NoteMark } from '../enums/note-mark.enum';
import { Card } from '../../cards/entities/card.entity';
import { GamePlayer } from '../../games/entities/game-player.entity';

@Entity('player_notes')
export class PlayerNote {
  @PrimaryColumn({ name: 'game_player_id', type: 'int' })
  gamePlayerId: number;

  @PrimaryColumn({ name: 'card_id', type: 'int' })
  cardId: number;

  @ManyToOne(() => GamePlayer, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'game_player_id' })
  gamePlayer: Relation<GamePlayer>;

  @ManyToOne(() => Card, { nullable: false })
  @JoinColumn({ name: 'card_id' })
  card: Relation<Card>;

  @Column({
    type: 'enum',
    enum: NoteMark,
    enumName: 'note_mark',
    default: NoteMark.Unknown,
  })
  mark: NoteMark;

  @Column({ name: 'custom_note', type: 'varchar', length: 100, nullable: true })
  customNote: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

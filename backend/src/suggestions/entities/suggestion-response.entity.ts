import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { ResponseResult } from '../enums/response-result.enum';
import { Card } from '../../cards/entities/card.entity';
import { GamePlayer } from '../../games/entities/game-player.entity';
import { Suggestion } from './suggestion.entity';

@Entity('suggestion_responses')
@Unique('uq_response_responder', ['suggestionId', 'responderPlayerId'])
export class SuggestionResponse {
  @PrimaryColumn({ name: 'suggestion_id', type: 'int' })
  suggestionId: number;

  @PrimaryColumn({ name: 'response_order', type: 'int' })
  responseOrder: number;

  @ManyToOne(() => Suggestion, (suggestion) => suggestion.responses, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'suggestion_id' })
  suggestion: Relation<Suggestion>;

  @Column({ name: 'responder_player_id', type: 'int' })
  responderPlayerId: number;

  @ManyToOne(() => GamePlayer, { nullable: false })
  @JoinColumn({ name: 'responder_player_id' })
  responderPlayer: Relation<GamePlayer>;

  @Column({ type: 'enum', enum: ResponseResult, enumName: 'response_result' })
  result: ResponseResult;

  @Column({ name: 'shown_card_id', type: 'int', nullable: true })
  shownCardId: number | null;

  @ManyToOne(() => Card, { nullable: true })
  @JoinColumn({ name: 'shown_card_id' })
  shownCard: Relation<Card> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

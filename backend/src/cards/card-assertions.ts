import { BadRequestException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { Card } from './entities/card.entity';
import { CardType } from './enums/card-type.enum';

const INVALID_CARD_MESSAGES: Record<CardType, string> = {
  [CardType.Suspect]: 'Escolha um suspeito válido',
  [CardType.Weapon]: 'Escolha uma arma válida',
  [CardType.Place]: 'Escolha um local válido',
};

export async function assertCardType(
  manager: EntityManager,
  cardId: number,
  type: CardType,
): Promise<void> {
  const exists = await manager
    .getRepository(Card)
    .existsBy({ id: cardId, type });
  if (!exists) throw new BadRequestException(INVALID_CARD_MESSAGES[type]);
}

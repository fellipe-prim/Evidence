import { Controller, Get, Param } from '@nestjs/common';
import { z } from 'zod';
import { CardsService } from './cards.service';
import { Card } from './entities/card.entity';

const idSchema = z.coerce
  .number({ error: 'O id deve ser um número' })
  .int('O id deve ser um número inteiro')
  .positive('O id deve ser positivo');

@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Get()
  findAll(): Promise<Card[]> {
    return this.cardsService.findAll();
  }

  @Get(':id')
  findById(@Param('id', { schema: idSchema }) id: number): Promise<Card> {
    return this.cardsService.findById(id);
  }
}

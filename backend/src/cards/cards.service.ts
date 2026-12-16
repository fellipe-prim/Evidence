import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Card } from './entities/card.entity';

@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(Card)
    private readonly cardsRepository: Repository<Card>,
  ) {}

  findAll(): Promise<Card[]> {
    return this.cardsRepository.find({ order: { type: 'ASC', name: 'ASC' } });
  }

  async findById(id: number): Promise<Card> {
    const card = await this.cardsRepository.findOneBy({ id });
    if (!card) throw new NotFoundException('Carta não encontrada');
    return card;
  }

  findByIds(ids: number[]): Promise<Card[]> {
    return this.cardsRepository.findBy({ id: In(ids) });
  }
}

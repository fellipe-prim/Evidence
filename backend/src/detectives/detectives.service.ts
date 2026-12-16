import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Detective } from './entities/detective.entity';

@Injectable()
export class DetectivesService {
  constructor(
    @InjectRepository(Detective)
    private readonly detectivesRepository: Repository<Detective>,
  ) {}

  findAll(): Promise<Detective[]> {
    return this.detectivesRepository.find({
      relations: { startPlace: true },
      order: { id: 'ASC' },
    });
  }

  async findById(id: number): Promise<Detective> {
    const detective = await this.detectivesRepository.findOneBy({ id });
    if (!detective) throw new NotFoundException('Detetive não encontrado');
    return detective;
  }
}

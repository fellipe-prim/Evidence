import { Controller, Get } from '@nestjs/common';
import { DetectivesService } from './detectives.service';
import { Detective } from './entities/detective.entity';

@Controller('detectives')
export class DetectivesController {
  constructor(private readonly detectivesService: DetectivesService) {}

  @Get()
  findAll(): Promise<Detective[]> {
    return this.detectivesService.findAll();
  }
}

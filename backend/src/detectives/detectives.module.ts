import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetectivesController } from './detectives.controller';
import { DetectivesService } from './detectives.service';
import { Detective } from './entities/detective.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Detective])],
  controllers: [DetectivesController],
  providers: [DetectivesService],
  exports: [DetectivesService],
})
export class DetectivesModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Accusation } from './entities/accusation.entity';
import { AccusationsController } from './accusations.controller';
import { AccusationsService } from './accusations.service';

@Module({
  imports: [TypeOrmModule.forFeature([Accusation])],
  controllers: [AccusationsController],
  providers: [AccusationsService],
})
export class AccusationsModule {}

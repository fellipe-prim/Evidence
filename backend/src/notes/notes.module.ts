import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlayerNote } from './entities/player-note.entity';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';

@Module({
  imports: [TypeOrmModule.forFeature([PlayerNote])],
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}

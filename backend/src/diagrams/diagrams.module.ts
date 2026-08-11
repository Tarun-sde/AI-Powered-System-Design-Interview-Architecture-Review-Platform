import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module';
import { DiagramsController } from './diagrams.controller';
import { DiagramsRepository } from './diagrams.repository';

@Module({
  imports: [ProjectsModule],
  controllers: [DiagramsController],
  providers: [DiagramsRepository],
})
export class DiagramsModule {}

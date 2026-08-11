import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProjectsRepository } from '../projects/projects.repository';
import { DiagramsRepository } from './diagrams.repository';
import { CreateDiagramDto, UpdateDiagramDto } from './dto';
import { validateGraph } from './graph';

@ApiTags('diagrams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class DiagramsController {
  constructor(
    private readonly diagrams: DiagramsRepository,
    private readonly projects: ProjectsRepository,
  ) {}

  @Get('projects/:projectId/diagrams')
  list(
    @CurrentUser() user: AuthUser,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ) {
    return this.diagrams.listByProject(projectId, user.id);
  }

  @Post('projects/:projectId/diagrams')
  async create(
    @CurrentUser() user: AuthUser,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateDiagramDto,
  ) {
    if (!(await this.projects.findOwned(projectId, user.id))) {
      throw new NotFoundException();
    }
    return this.diagrams.create(projectId, dto.name ?? 'Untitled');
  }

  @Get('diagrams/:id')
  async get(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const diagram = await this.diagrams.findOwned(id, user.id);
    if (!diagram) throw new NotFoundException();
    return diagram;
  }

  @Patch('diagrams/:id')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDiagramDto,
  ) {
    const graph =
      dto.graph === undefined ? undefined : validateGraph(dto.graph);
    const diagram = await this.diagrams.update(id, user.id, {
      name: dto.name,
      graph,
    });
    if (!diagram) throw new NotFoundException();
    return diagram;
  }

  @Delete('diagrams/:id')
  @HttpCode(204)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    if (!(await this.diagrams.delete(id, user.id)))
      throw new NotFoundException();
  }
}

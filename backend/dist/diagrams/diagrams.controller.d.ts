import type { AuthUser } from '../auth/current-user.decorator';
import { ProjectsRepository } from '../projects/projects.repository';
import { DiagramsRepository } from './diagrams.repository';
import { CreateDiagramDto, UpdateDiagramDto } from './dto';
export declare class DiagramsController {
    private readonly diagrams;
    private readonly projects;
    constructor(diagrams: DiagramsRepository, projects: ProjectsRepository);
    list(user: AuthUser, projectId: string): Promise<import("./diagrams.repository").Diagram[]>;
    create(user: AuthUser, projectId: string, dto: CreateDiagramDto): Promise<import("./diagrams.repository").Diagram>;
    get(user: AuthUser, id: string): Promise<import("./diagrams.repository").Diagram>;
    update(user: AuthUser, id: string, dto: UpdateDiagramDto): Promise<import("./diagrams.repository").Diagram>;
    remove(user: AuthUser, id: string): Promise<void>;
}

import type { AuthUser } from '../auth/current-user.decorator';
import { CreateProjectDto, UpdateProjectDto } from './dto';
import { ProjectsRepository } from './projects.repository';
export declare class ProjectsController {
    private readonly projects;
    constructor(projects: ProjectsRepository);
    list(user: AuthUser): Promise<import("./projects.repository").Project[]>;
    create(user: AuthUser, dto: CreateProjectDto): Promise<import("./projects.repository").Project>;
    get(user: AuthUser, id: string): Promise<import("./projects.repository").Project>;
    update(user: AuthUser, id: string, dto: UpdateProjectDto): Promise<import("./projects.repository").Project>;
    remove(user: AuthUser, id: string): Promise<void>;
}

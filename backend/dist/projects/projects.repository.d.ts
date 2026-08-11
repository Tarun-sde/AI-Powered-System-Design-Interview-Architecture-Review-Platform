import { Pool } from 'pg';
export type Project = {
    id: string;
    user_id: string;
    name: string;
    description: string;
    created_at: Date;
    updated_at: Date;
};
export declare class ProjectsRepository {
    private readonly db;
    constructor(db: Pool);
    listByUser(userId: string): Promise<Project[]>;
    findOwned(id: string, userId: string): Promise<Project>;
    create(userId: string, name: string, description: string): Promise<Project>;
    update(id: string, userId: string, fields: {
        name?: string;
        description?: string;
    }): Promise<Project>;
    delete(id: string, userId: string): Promise<number>;
}

import { Pool } from 'pg';
import { Graph } from './graph';
export type Diagram = {
    id: string;
    project_id: string;
    name: string;
    graph: Graph;
    created_at: Date;
    updated_at: Date;
};
export declare class DiagramsRepository {
    private readonly db;
    constructor(db: Pool);
    listByProject(projectId: string, userId: string): Promise<Diagram[]>;
    findOwned(id: string, userId: string): Promise<Diagram>;
    create(projectId: string, name: string): Promise<Diagram>;
    update(id: string, userId: string, fields: {
        name?: string;
        graph?: Graph;
    }): Promise<Diagram>;
    delete(id: string, userId: string): Promise<number>;
}

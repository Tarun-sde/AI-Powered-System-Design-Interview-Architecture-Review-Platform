import { Pool } from 'pg';
export declare class HealthController {
    private readonly db;
    constructor(db: Pool);
    check(): Promise<{
        status: string;
        uptime: number;
    }>;
    ready(): Promise<{
        status: string;
    }>;
}

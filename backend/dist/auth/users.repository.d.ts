import { Pool } from 'pg';
export type User = {
    id: string;
    email: string;
    password_hash: string;
    is_admin: boolean;
    created_at: Date;
};
export declare class UsersRepository {
    private readonly db;
    constructor(db: Pool);
    findByEmail(email: string): Promise<User>;
    findById(id: string): Promise<User>;
    create(email: string, passwordHash: string): Promise<User>;
}

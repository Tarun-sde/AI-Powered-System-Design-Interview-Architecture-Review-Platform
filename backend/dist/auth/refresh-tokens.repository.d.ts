import { Pool } from 'pg';
export type RefreshToken = {
    id: string;
    user_id: string;
    token_hash: string;
    family_id: string;
    expires_at: Date;
    rotated_at: Date | null;
    revoked_at: Date | null;
};
export declare class RefreshTokensRepository {
    private readonly db;
    constructor(db: Pool);
    findByHash(hash: string): Promise<RefreshToken>;
    insert(userId: string, hash: string, familyId: string, expiresAt: Date): Promise<import("pg").QueryResult<any>>;
    markRotated(id: string): Promise<import("pg").QueryResult<any>>;
    revokeFamily(familyId: string): Promise<import("pg").QueryResult<any>>;
}

import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DB } from '../db/db.token';

export type RefreshToken = {
  id: string;
  user_id: string;
  token_hash: string;
  family_id: string;
  expires_at: Date;
  rotated_at: Date | null;
  revoked_at: Date | null;
};

@Injectable()
export class RefreshTokensRepository {
  constructor(@Inject(DB) private readonly db: Pool) {}

  findByHash(hash: string) {
    return this.db
      .query<RefreshToken>(
        'select * from refresh_tokens where token_hash = $1',
        [hash],
      )
      .then((r) => r.rows[0]);
  }

  insert(userId: string, hash: string, familyId: string, expiresAt: Date) {
    return this.db.query(
      'insert into refresh_tokens (user_id, token_hash, family_id, expires_at) values ($1, $2, $3, $4)',
      [userId, hash, familyId, expiresAt],
    );
  }

  markRotated(id: string) {
    return this.db.query(
      'update refresh_tokens set rotated_at = now() where id = $1',
      [id],
    );
  }

  /** Reuse of an already-rotated token means the cookie leaked: kill the chain. */
  revokeFamily(familyId: string) {
    return this.db.query(
      'update refresh_tokens set revoked_at = now() where family_id = $1 and revoked_at is null',
      [familyId],
    );
  }
}

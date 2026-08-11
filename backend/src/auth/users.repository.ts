import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DB } from '../db/db.token';

export type User = {
  id: string;
  email: string;
  password_hash: string;
  is_admin: boolean;
  created_at: Date;
};

@Injectable()
export class UsersRepository {
  constructor(@Inject(DB) private readonly db: Pool) {}

  findByEmail(email: string) {
    return this.db
      .query<User>('select * from users where lower(email) = lower($1)', [
        email,
      ])
      .then((r) => r.rows[0]);
  }

  findById(id: string) {
    return this.db
      .query<User>('select * from users where id = $1', [id])
      .then((r) => r.rows[0]);
  }

  create(email: string, passwordHash: string) {
    return this.db
      .query<User>(
        'insert into users (email, password_hash) values ($1, $2) returning *',
        [email.toLowerCase(), passwordHash],
      )
      .then((r) => r.rows[0]);
  }
}

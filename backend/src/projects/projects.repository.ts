import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DB } from '../db/db.token';

export type Project = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  created_at: Date;
  updated_at: Date;
};

/**
 * Ownership lives in the where clause. Every statement is scoped by user_id, so
 * "not yours" and "does not exist" are the same result and there is no
 * read-then-check race. See docs/adr/0001-resource-ownership.md.
 */
@Injectable()
export class ProjectsRepository {
  constructor(@Inject(DB) private readonly db: Pool) {}

  listByUser(userId: string) {
    return this.db
      .query<Project>(
        'select * from projects where user_id = $1 order by updated_at desc',
        [userId],
      )
      .then((r) => r.rows);
  }

  findOwned(id: string, userId: string) {
    return this.db
      .query<Project>('select * from projects where id = $1 and user_id = $2', [
        id,
        userId,
      ])
      .then((r) => r.rows[0]);
  }

  create(userId: string, name: string, description: string) {
    return this.db
      .query<Project>(
        'insert into projects (user_id, name, description) values ($1, $2, $3) returning *',
        [userId, name, description],
      )
      .then((r) => r.rows[0]);
  }

  update(
    id: string,
    userId: string,
    fields: { name?: string; description?: string },
  ) {
    return this.db
      .query<Project>(
        `update projects
            set name = coalesce($3, name),
                description = coalesce($4, description),
                updated_at = now()
          where id = $1 and user_id = $2
          returning *`,
        [id, userId, fields.name ?? null, fields.description ?? null],
      )
      .then((r) => r.rows[0]);
  }

  delete(id: string, userId: string) {
    return this.db
      .query('delete from projects where id = $1 and user_id = $2', [
        id,
        userId,
      ])
      .then((r) => r.rowCount ?? 0);
  }
}

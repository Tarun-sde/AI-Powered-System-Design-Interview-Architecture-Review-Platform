import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DB } from '../db/db.token';
import { Graph } from './graph';

export type Diagram = {
  id: string;
  project_id: string;
  name: string;
  graph: Graph;
  created_at: Date;
  updated_at: Date;
};

/**
 * Ownership is enforced by joining through projects on every statement — a
 * diagram id alone is never enough to read or write.
 */
@Injectable()
export class DiagramsRepository {
  constructor(@Inject(DB) private readonly db: Pool) {}

  listByProject(projectId: string, userId: string) {
    return this.db
      .query<Diagram>(
        `select d.* from diagrams d
           join projects p on p.id = d.project_id
          where d.project_id = $1 and p.user_id = $2
          order by d.updated_at desc`,
        [projectId, userId],
      )
      .then((r) => r.rows);
  }

  findOwned(id: string, userId: string) {
    return this.db
      .query<Diagram>(
        `select d.* from diagrams d
           join projects p on p.id = d.project_id
          where d.id = $1 and p.user_id = $2`,
        [id, userId],
      )
      .then((r) => r.rows[0]);
  }

  create(projectId: string, name: string) {
    return this.db
      .query<Diagram>(
        'insert into diagrams (project_id, name) values ($1, $2) returning *',
        [projectId, name],
      )
      .then((r) => r.rows[0]);
  }

  update(id: string, userId: string, fields: { name?: string; graph?: Graph }) {
    return this.db
      .query<Diagram>(
        `update diagrams d
            set name = coalesce($3, d.name),
                graph = coalesce($4::jsonb, d.graph),
                updated_at = now()
           from projects p
          where d.project_id = p.id and d.id = $1 and p.user_id = $2
          returning d.*`,
        [
          id,
          userId,
          fields.name ?? null,
          fields.graph ? JSON.stringify(fields.graph) : null,
        ],
      )
      .then((r) => r.rows[0]);
  }

  delete(id: string, userId: string) {
    return this.db
      .query(
        `delete from diagrams d
          using projects p
          where d.project_id = p.id and d.id = $1 and p.user_id = $2`,
        [id, userId],
      )
      .then((r) => r.rowCount ?? 0);
  }
}

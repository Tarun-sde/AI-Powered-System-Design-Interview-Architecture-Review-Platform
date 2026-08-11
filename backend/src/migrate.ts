import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';

/**
 * Applies migrations/*.sql in filename order, once each. Runs as a separate
 * step before the app starts (see docker-compose + package.json), so a schema
 * change never races the API accepting traffic.
 */
async function main() {
  const dir = join(__dirname, '..', 'migrations');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query(
    'create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())',
  );
  const applied = new Set(
    (
      await pool.query<{ name: string }>('select name from _migrations')
    ).rows.map((r) => r.name),
  );

  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    if (applied.has(file)) continue;
    const sql = readFileSync(join(dir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query(sql);
      await client.query('insert into _migrations(name) values ($1)', [file]);
      await client.query('commit');
      console.log(`applied ${file}`);
    } catch (err) {
      await client.query('rollback');
      throw err;
    } finally {
      client.release();
    }
  }
  await pool.end();
}

main().catch((err) => {
  console.error('migration failed:', err);
  process.exit(1);
});

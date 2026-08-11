"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const pg_1 = require("pg");
async function main() {
    const dir = (0, node_path_1.join)(__dirname, '..', 'migrations');
    const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
    await pool.query('create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())');
    const applied = new Set((await pool.query('select name from _migrations')).rows.map((r) => r.name));
    for (const file of (0, node_fs_1.readdirSync)(dir)
        .filter((f) => f.endsWith('.sql'))
        .sort()) {
        if (applied.has(file))
            continue;
        const sql = (0, node_fs_1.readFileSync)((0, node_path_1.join)(dir, file), 'utf8');
        const client = await pool.connect();
        try {
            await client.query('begin');
            await client.query(sql);
            await client.query('insert into _migrations(name) values ($1)', [file]);
            await client.query('commit');
            console.log(`applied ${file}`);
        }
        catch (err) {
            await client.query('rollback');
            throw err;
        }
        finally {
            client.release();
        }
    }
    await pool.end();
}
main().catch((err) => {
    console.error('migration failed:', err);
    process.exit(1);
});
//# sourceMappingURL=migrate.js.map
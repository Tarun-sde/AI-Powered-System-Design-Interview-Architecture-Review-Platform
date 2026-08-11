ADR-001: Raw `pg` + hand-rolled SQL migrations instead of an ORM

Context

Phase 1 needs three tables and a token store. The app's whole point is teaching
system design, so the data layer is something reviewers will read. An ORM hides
the SQL that ownership authorization depends on.

Decision

A single `pg.Pool` behind a `DB` provider token, repositories that write SQL
directly, and a ~30-line migration runner (`src/migrate.ts`: `_migrations`
table, sorted `.sql` files, one transaction per file).

Ownership is enforced in the query, not in a service-layer check:
`where id = $1 and user_id = $2` for projects, and a `join projects p` for
diagrams. A missing row and a row owned by someone else both return 404, so the
API never confirms that an id exists.

The React Flow document lives in one `jsonb` column (`{version, nodes, edges}`)
rather than normalized `nodes`/`edges` tables. It is always read and written
whole, and Phase 2 versioning stores snapshots — normalizing would buy joins
nobody issues.

Alternatives considered

- Prisma — extra codegen step, migration engine, and a query builder to learn
  around; the generated client obscures the authz predicate.
- TypeORM — entity decorators conflict with `erasableSyntaxOnly`, and its
  migration story is heavier than sorted `.sql` files.
- Normalized node/edge tables — correct if the editor mutated single nodes
  server-side. It doesn't; the client PATCHes the whole graph.

Consequences

+ Every authorization rule is visible in the SQL that runs.
+ No ORM version pinned to a Postgres version, no codegen in CI.
+ `graph` validated once by `validateGraph` (version pin, id uniqueness, edge
  endpoints, `MAX_NODES` cap) — a trust boundary, so it is not lazy code.
- Hand-written SQL per repository method; no free `findMany` conveniences.
- Migrations are forward-only. No `down` scripts until something needs one.
- Graph queries can't filter by node without `jsonb` operators. Fine today.

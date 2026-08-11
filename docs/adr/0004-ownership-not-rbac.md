ADR-004: Resource ownership instead of RBAC

Context

Every project and diagram belongs to exactly one user. The roadmap's guiding
sentence is "build the smallest system that demonstrates the architectural
concept correctly", and the concept here is authorization, not role modelling.
A `roles`/`permissions`/`role_permissions` triple would be three tables and a
policy layer serving a system with one kind of actor.

Decision

Ownership is a column, not a subsystem: `projects.user_id` references
`users.id`, and diagrams inherit it through `diagrams.project_id`. The check
lives in the WHERE clause of the query that does the work —
`where id = $1 and user_id = $2` for projects, a `join projects p` for diagrams
— so there is no window between "check access" and "use the row", and no code
path that can read a row without the predicate.

Not-yours and not-found both return 404. A 403 would confirm the id exists,
which leaks the id space to anyone who can enumerate.

`users.is_admin` exists as a boolean and nothing reads it yet. It is the one
piece of speculative schema kept deliberately: adding a column to a live table
later is a migration, and Phase 3+ needs an admin view.

Alternatives considered

- Full RBAC (roles, permissions, join tables) — the interesting version of this
  problem, and the wrong one to solve when every resource has a single owner.
- CASL / a policy library — a dependency and a DSL to express one predicate
  that SQL already expresses.
- Service-layer check (`if (project.user_id !== user.id) throw`) — requires
  fetching the row unscoped first, so every new query is a chance to forget.

Consequences

+ Authorization is impossible to bypass by adding a new query, because the
  scoping is in the only query that returns the row.
+ Verified: a second user gets 404 on GET project, GET diagram, and DELETE
  diagram belonging to the first.
+ No role tables, no policy engine, no permission cache to invalidate.
- Sharing a project with another user needs a real change — a `project_members`
  table and predicates that check membership rather than ownership. Expected;
  Phase 1 has no sharing.
- 404-for-forbidden is slightly harder to debug than 403 when it's your own
  account misbehaving.
- `is_admin` is dead weight until something reads it.

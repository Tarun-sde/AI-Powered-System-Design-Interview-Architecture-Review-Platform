-- Phase 1 schema: users, projects, diagrams (+ refresh token rotation store).
create extension if not exists pgcrypto;

create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  password_hash text not null,
  is_admin      boolean not null default false,
  created_at    timestamptz not null default now()
);

create table if not exists projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id) on delete cascade,
  name        text not null,
  description text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists projects_user_id_idx on projects(user_id);

-- graph holds the React Flow document ({version, nodes, edges}). Phase 2 adds
-- version history; Phase 1 stores one current graph per diagram.
create table if not exists diagrams (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name       text not null default 'Untitled',
  graph      jsonb not null default '{"version":1,"nodes":[],"edges":[]}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists diagrams_project_id_idx on diagrams(project_id);

-- Opaque refresh tokens, hashed at rest. rotated_at non-null = already used;
-- presenting it again means theft or replay, so the family gets revoked.
create table if not exists refresh_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  family_id  uuid not null,
  expires_at timestamptz not null,
  rotated_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists refresh_tokens_family_idx on refresh_tokens(family_id);

create table if not exists floor (
  id integer primary key,
  revision bigint not null,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

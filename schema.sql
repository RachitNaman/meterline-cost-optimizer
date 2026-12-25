-- Safe to run repeatedly: npm run db:setup
create table if not exists reports (
  id text primary key,
  workload jsonb not null,
  report jsonb not null,
  created_at timestamptz not null default now()
);

-- Contact details live only here. The public report page never reads this table.
create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id),
  kind text not null check (kind in ('report', 'price-alert')),
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null,
  primary key (key, window_start)
);

create table if not exists llm_spend (
  day date primary key,
  micro_usd bigint not null
);

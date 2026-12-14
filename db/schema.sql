-- Luci & Rubén: esquema de base de datos (Neon / PostgreSQL)
-- Lo ejecuta `npm run db:setup`. Se puede correr varias veces sin romper nada.

create table if not exists settings (
  id             int primary key default 1 check (id = 1),
  together_since date,
  next_visit     timestamptz
);

create table if not exists login_attempts (
  id           bigint generated always as identity primary key,
  ip_hash      text not null,
  attempted_at timestamptz not null default now()
);
create index if not exists login_attempts_recent on login_attempts (ip_hash, attempted_at);

create table if not exists letters (
  id        bigint generated always as identity primary key,
  kind      text not null check (kind in ('principal','abreme')),
  title     text not null,
  body      text not null default '',
  opened_at timestamptz
);
create unique index if not exists one_main_letter on letters (kind) where kind = 'principal';

-- Las cartas que ya existían quedan como de Rubén.
alter table letters add column if not exists author text not null default 'ruben';

do $$ begin if not exists (select 1 from pg_constraint where conname = 'letters_author_check' and conrelid = 'letters'::regclass) then alter table letters add constraint letters_author_check check (author in ('ruben','luci')); end if; end $$;

create table if not exists plans (
  id         bigint generated always as identity primary key,
  category   text not null check (category in ('ruben','luci','pendientes','videos','fotos')),
  content    text not null,
  link       text,
  done       boolean not null default false,
  created_at timestamptz not null default now(),
  check (category not in ('videos','fotos') or coalesce(link, '') <> '')
);

create table if not exists photos (
  id         bigint generated always as identity primary key,
  url        text not null,
  caption    text,
  taken_on   date,
  created_at timestamptz not null default now()
);

create table if not exists songs (
  id           bigint generated always as identity primary key,
  title        text not null,
  url          text not null,
  dedicated_by text not null check (dedicated_by in ('ruben','luci')),
  note         text,
  dedicated_on date
);

create table if not exists reasons (
  id            bigint generated always as identity primary key,
  content       text not null,
  last_shown_at timestamptz
);

-- Las razones que ya existían quedan como de Rubén.
alter table reasons add column if not exists author text not null default 'ruben';

do $$ begin if not exists (select 1 from pg_constraint where conname = 'reasons_author_check' and conrelid = 'reasons'::regclass) then alter table reasons add constraint reasons_author_check check (author in ('ruben','luci')); end if; end $$;

create table if not exists coupons (
  id          bigint generated always as identity primary key,
  title       text not null,
  redeemed_at timestamptz
);

-- The Drunken Crab: database for live mode. Run once in Supabase > SQL Editor.
-- The website talks to it only from the server with the service role key, so RLS stays on with no public policies.

create table if not exists public.kv (
  key text primary key,          -- menu, settings, inventory, moves, invoices
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.kv enable row level security;

create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new',
  paid boolean not null default false,
  data jsonb not null             -- the full order (customer, lines, totals)
);
create index if not exists orders_created_idx on public.orders (created_at desc);
alter table public.orders enable row level security;

-- Public bucket for the dish photos uploaded from the portal.
insert into storage.buckets (id, name, public) values ('menu', 'menu', true) on conflict (id) do nothing;

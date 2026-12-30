-- ClimbTop schema. Run once in Supabase Dashboard -> SQL Editor.

-- Single-row table holding the price the current top spot paid (0 = nobody yet).
create table if not exists game_state (
  id int primary key default 1 check (id = 1),
  last_price int not null default 0
);
insert into game_state (id, last_price) values (1, 0) on conflict (id) do nothing;

-- Orders created at checkout, before payment is confirmed.
create table if not exists pending_orders (
  order_id text primary key,
  name text not null,
  description text not null,
  website text not null,
  logo_url text not null,
  amount int not null,                       -- rupees
  status text not null default 'created',    -- created | claimed | stale | refunded
  created_at timestamptz not null default now()
);

-- Every paid listing. The newest non-hidden row is the current top spot.
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  website text not null,
  logo_url text not null,
  amount int not null,                       -- rupees paid for this spot
  razorpay_order_id text not null unique,
  razorpay_payment_id text not null unique,
  is_hidden boolean not null default false,  -- set true to take a listing down
  created_at timestamptz not null default now()
);
create index if not exists listings_created_idx on listings (created_at desc);

-- All access goes through the server with the service-role key; block everyone else.
alter table game_state enable row level security;
alter table pending_orders enable row level security;
alter table listings enable row level security;

-- Atomically claim the top spot after a verified payment.
-- Returns: ok | stale (someone paid first -> caller must refund) | missing
create or replace function claim_spot(p_order_id text, p_payment_id text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  s game_state%rowtype;
  o pending_orders%rowtype;
begin
  select * into s from game_state where id = 1 for update;      -- serialises all claims
  select * into o from pending_orders where order_id = p_order_id for update;

  if not found then return 'missing'; end if;
  if o.status = 'claimed' then return 'ok'; end if;              -- idempotent retry / webhook
  if o.status in ('stale', 'refunded') then return 'stale'; end if;

  if o.amount <> s.last_price + 1 then
    update pending_orders set status = 'stale' where order_id = p_order_id;
    return 'stale';
  end if;

  insert into listings (name, description, website, logo_url, amount, razorpay_order_id, razorpay_payment_id)
  values (o.name, o.description, o.website, o.logo_url, o.amount, o.order_id, p_payment_id);

  update game_state set last_price = o.amount where id = 1;
  update pending_orders set status = 'claimed' where order_id = p_order_id;
  return 'ok';
end;
$$;

revoke all on function claim_spot(text, text) from public, anon, authenticated;
grant execute on function claim_spot(text, text) to service_role;

-- Public bucket for uploaded logos.
insert into storage.buckets (id, name, public)
values ('logos', 'logos', true)
on conflict (id) do nothing;

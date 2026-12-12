create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  language text not null default 'ar',
  timezone text not null default 'Africa/Algiers',
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated using (id = (select auth.uid()));

create table public.stores (
  id text primary key,
  name text not null,
  discovery_supported boolean not null default false,
  claim_supported boolean not null default false,
  ownership_check_supported boolean not null default false,
  data_source text,
  status text not null default 'unknown',
  last_health_at timestamptz,
  last_error text,
  notes text
);
grant select on public.stores to authenticated;
alter table public.stores enable row level security;
create policy "stores read" on public.stores for select to authenticated using (true);
insert into public.stores (id,name,discovery_supported,claim_supported,ownership_check_supported,data_source,notes) values
('epic','Epic Games Store',true,false,false,'Epic freeGamesPromotions public feed + GamerPower','Automatic claiming not supported: Epic offers no official claim API.'),
('steam','Steam',true,false,false,'GamerPower public API','Automatic claiming not supported via official Steam Web API.'),
('gog','GOG',true,false,false,'GamerPower public API','Claims require the GOG website.'),
('amazon','Amazon Prime Gaming / Luna',true,false,false,'GamerPower public API','Requires Prime membership; no public claim API.'),
('ubisoft','Ubisoft Connect',true,false,false,'GamerPower public API','No public claim API.'),
('itch','itch.io',true,false,false,'GamerPower public API','Claims happen on itch.io pages.');

create table public.games (
  id uuid primary key default gen_random_uuid(),
  store_id text not null references public.stores(id),
  external_id text not null,
  title text not null,
  description text,
  cover_url text,
  store_url text,
  genre text,
  release_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, external_id)
);
grant select on public.games to authenticated;
alter table public.games enable row level security;
create policy "games read" on public.games for select to authenticated using (true);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  store_id text not null references public.stores(id),
  offer_type text not null default 'unknown',
  verification_status text not null default 'unverified',
  verification_source text,
  original_price numeric,
  current_price numeric,
  currency text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  last_checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (game_id, offer_type)
);
create index offers_store_idx on public.offers(store_id);
create index offers_active_idx on public.offers(is_active, ends_at);
grant select on public.offers to authenticated;
alter table public.offers enable row level security;
create policy "offers read" on public.offers for select to authenticated using (true);

create table public.connected_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  store_id text not null references public.stores(id),
  status text not null default 'not_connected',
  external_username text,
  external_user_id text,
  connected_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, store_id)
);
grant select, insert, update, delete on public.connected_accounts to authenticated;
alter table public.connected_accounts enable row level security;
create policy "own accounts" on public.connected_accounts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  game_id uuid not null references public.games(id) on delete cascade,
  status text not null default 'pending',
  ownership_verified boolean not null default false,
  verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, game_id)
);
create index user_library_game_idx on public.user_library(game_id);
grant select, insert, update, delete on public.user_library to authenticated;
alter table public.user_library enable row level security;
create policy "own library" on public.user_library for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.claim_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  offer_id uuid not null references public.offers(id) on delete cascade,
  status text not null default 'queued',
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, offer_id)
);
create index claim_queue_user_idx on public.claim_queue(user_id, created_at desc);
create index claim_queue_offer_idx on public.claim_queue(offer_id);
grant select, insert, update, delete on public.claim_queue to authenticated;
alter table public.claim_queue enable row level security;
create policy "own queue" on public.claim_queue for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.claim_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  offer_id uuid references public.offers(id) on delete set null,
  game_title text not null,
  store_id text not null,
  status text not null,
  message text,
  created_at timestamptz not null default now()
);
create index claim_history_user_idx on public.claim_history(user_id, created_at desc);
create index claim_history_offer_idx on public.claim_history(offer_id);
grant select, insert on public.claim_history to authenticated;
alter table public.claim_history enable row level security;
create policy "own history select" on public.claim_history for select to authenticated using (user_id = (select auth.uid()));
create policy "own history insert" on public.claim_history for insert to authenticated with check (user_id = (select auth.uid()));

create table public.scan_jobs (
  id uuid primary key default gen_random_uuid(),
  triggered_by uuid,
  trigger text not null default 'manual',
  status text not null default 'running',
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  games_found int not null default 0,
  new_offers int not null default 0,
  error text
);
create index scan_jobs_started_idx on public.scan_jobs(started_at desc);
grant select on public.scan_jobs to authenticated;
alter table public.scan_jobs enable row level security;
create policy "scan jobs read" on public.scan_jobs for select to authenticated using (true);

create table public.scan_results (
  id uuid primary key default gen_random_uuid(),
  scan_job_id uuid not null references public.scan_jobs(id) on delete cascade,
  store_id text not null references public.stores(id),
  status text not null,
  items int not null default 0,
  error text,
  created_at timestamptz not null default now()
);
create index scan_results_job_idx on public.scan_results(scan_job_id);
grant select on public.scan_results to authenticated;
alter table public.scan_results enable row level security;
create policy "scan results read" on public.scan_results for select to authenticated using (true);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications(user_id, created_at desc);
grant select, update, delete on public.notifications to authenticated;
alter table public.notifications enable row level security;
create policy "own notif select" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "own notif update" on public.notifications for update to authenticated using (user_id = (select auth.uid()));
create policy "own notif delete" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

create table public.automation_settings (
  user_id uuid primary key,
  mode text not null default 'AUTO',
  scan_frequency text not null default 'daily',
  notify_new boolean not null default true,
  notify_claimed boolean not null default true,
  notify_expiring boolean not null default true,
  notify_failed boolean not null default true,
  notify_auth boolean not null default true,
  enabled_stores text[] not null default array['epic','steam','gog','amazon','ubisoft','itch'],
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.automation_settings to authenticated;
alter table public.automation_settings enable row level security;
create policy "own settings select" on public.automation_settings for select to authenticated using (user_id = (select auth.uid()));
create policy "own settings insert" on public.automation_settings for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own settings update" on public.automation_settings for update to authenticated using (user_id = (select auth.uid()));

create table public.integration_logs (
  id uuid primary key default gen_random_uuid(),
  store_id text not null references public.stores(id),
  scan_job_id uuid references public.scan_jobs(id) on delete cascade,
  level text not null default 'info',
  message text not null,
  created_at timestamptz not null default now()
);
create index integration_logs_store_idx on public.integration_logs(store_id, created_at desc);
create index integration_logs_job_idx on public.integration_logs(scan_job_id);
grant select on public.integration_logs to authenticated;
alter table public.integration_logs enable row level security;
create policy "logs read" on public.integration_logs for select to authenticated using (true);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  insert into public.automation_settings (user_id) values (new.id);
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
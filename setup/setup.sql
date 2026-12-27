-- מריצים פעם אחת ב-Supabase: SQL Editor > New query > Run

create table public.plans (            -- one plan per student account
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  plan jsonb not null check (length(plan::text) < 60000),
  shared boolean not null default false,  -- the student agreed that the coordinator sees it
  updated_at timestamptz not null default now()
);
create table public.advisors (user_id uuid primary key references auth.users on delete cascade);
create table public.cards (            -- the coordinator's own notes, never visible to students
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create function public.is_advisor() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.advisors where user_id = (select auth.uid())) $$;
create function public.touch() returns trigger
  language plpgsql set search_path = ''
  as $$ begin new.updated_at = clock_timestamp(); return new; end $$;
create trigger plans_touch before insert or update on public.plans for each row execute function public.touch();
create trigger cards_touch before insert or update on public.cards for each row execute function public.touch();

alter table public.plans enable row level security;
alter table public.advisors enable row level security;
alter table public.cards enable row level security;

revoke all on public.plans, public.advisors, public.cards from anon, authenticated;
grant select, insert, delete on public.plans to authenticated;
grant update (plan, shared) on public.plans to authenticated;   -- nobody can move a plan to another account
grant select on public.advisors to authenticated;
grant select, insert, update, delete on public.cards to authenticated;
revoke execute on function public.is_advisor() from public, anon;
grant execute on function public.is_advisor() to authenticated;

create policy "own plan" on public.plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "coordinator reads shared plans" on public.plans for select to authenticated
  using (shared and (select public.is_advisor()));
create policy "coordinator updates shared plans" on public.plans for update to authenticated
  using (shared and (select public.is_advisor())) with check (shared and (select public.is_advisor()));
create policy "am I a coordinator" on public.advisors for select to authenticated
  using (user_id = (select auth.uid()));
create policy "coordinators only" on public.cards for all to authenticated
  using ((select public.is_advisor())) with check ((select public.is_advisor()));

alter publication supabase_realtime add table public.plans, public.cards;

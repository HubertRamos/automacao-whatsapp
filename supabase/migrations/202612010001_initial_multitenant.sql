-- WhatsApp AI: initial multi-tenant schema.
-- Apply this migration in the Supabase SQL Editor before enabling user access.

create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete restrict,
  full_name text,
  role text not null default 'owner' check (role in ('owner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_settings (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  assistant_name text not null default 'Assistente',
  assistant_tone text not null default 'friendly',
  business_description text,
  timezone text not null default 'America/Sao_Paulo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  phone_e164 text not null,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, phone_e164),
  unique (business_id, id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid not null,
  status text not null default 'open' check (status in ('open', 'waiting_human', 'human_active', 'resolved')),
  assigned_to uuid references auth.users(id) on delete set null,
  ai_paused boolean not null default false,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (business_id, customer_id) references public.customers(business_id, id),
  unique (business_id, id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  conversation_id uuid not null,
  direction text not null check (direction in ('inbound', 'outbound')),
  sender_type text not null check (sender_type in ('customer', 'assistant', 'human', 'system')),
  body text not null,
  provider_message_id text,
  created_at timestamptz not null default now(),
  foreign key (business_id, conversation_id) references public.conversations(business_id, id),
  unique (business_id, provider_message_id)
);

create index if not exists profiles_business_id_idx on public.profiles(business_id);
create index if not exists customers_business_id_idx on public.customers(business_id);
create index if not exists conversations_business_recent_idx on public.conversations(business_id, last_message_at desc);
create index if not exists messages_conversation_recent_idx on public.messages(business_id, conversation_id, created_at desc);

-- Every newly invited/authenticated user receives a profile without tenant access.
-- An administrator must assign business_id after creating the business.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.current_business_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select business_id from public.profiles where id = (select auth.uid())
$$;

alter table public.businesses enable row level security;
alter table public.profiles enable row level security;
alter table public.business_settings enable row level security;
alter table public.customers enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Users can read only their own profile and their assigned business.
create policy "profile_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "business_select_own" on public.businesses
  for select to authenticated using (id = (select public.current_business_id()));

-- No client-side INSERT/UPDATE policies for businesses or profiles:
-- tenant provisioning and account assignment remain an assisted/admin operation.
create policy "settings_select_own_business" on public.business_settings
  for select to authenticated using (business_id = (select public.current_business_id()));
create policy "settings_update_own_business" on public.business_settings
  for update to authenticated using (business_id = (select public.current_business_id()))
  with check (business_id = (select public.current_business_id()));

create policy "customers_select_own_business" on public.customers
  for select to authenticated using (business_id = (select public.current_business_id()));
create policy "conversations_select_own_business" on public.conversations
  for select to authenticated using (business_id = (select public.current_business_id()));
create policy "conversations_update_own_business" on public.conversations
  for update to authenticated using (business_id = (select public.current_business_id()))
  with check (business_id = (select public.current_business_id()));
create policy "messages_select_own_business" on public.messages
  for select to authenticated using (business_id = (select public.current_business_id()));

grant usage on schema public to authenticated;
grant select on public.businesses, public.profiles, public.business_settings, public.customers, public.conversations, public.messages to authenticated;
grant update on public.business_settings, public.conversations to authenticated;

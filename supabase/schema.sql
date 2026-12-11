-- Campus Soko database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade,full_name text not null default '',phone text,campus_name text,county text,role text not null default 'student' check(role in ('student','moderator','admin')),created_at timestamptz not null default now());
create table if not exists public.listings (id uuid primary key default gen_random_uuid(),seller_id uuid not null references public.profiles(id) on delete cascade,title text not null check(char_length(title) between 3 and 100),description text,price numeric(12,2) not null check(price>0),category text not null,campus_name text not null,county text,image_url text,status text not null default 'active' check(status in ('active','reserved','sold','hidden','removed')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index if not exists listings_active_created on public.listings(status,created_at desc);
create table if not exists public.messages (id uuid primary key default gen_random_uuid(),sender_id uuid not null references public.profiles(id) on delete cascade,recipient_id uuid not null references public.profiles(id) on delete cascade,body text not null check(char_length(body) between 1 and 2000),created_at timestamptz not null default now(),read_at timestamptz,check(sender_id<>recipient_id));
create index if not exists messages_pair on public.messages(sender_id,recipient_id,created_at);
create table if not exists public.favorites(user_id uuid not null references public.profiles(id) on delete cascade,listing_id uuid not null references public.listings(id) on delete cascade,created_at timestamptz not null default now(),primary key(user_id,listing_id));
create table if not exists public.payment_events(id uuid primary key default gen_random_uuid(),merchant_request_id text,checkout_request_id text,result_code integer,result_description text,amount numeric(12,2),mpesa_receipt text,phone_number text,transaction_date text,raw_payload jsonb,created_at timestamptz not null default now());
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,full_name,phone,campus_name,county) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.raw_user_meta_data->>'phone',new.raw_user_meta_data->>'campus_name',new.raw_user_meta_data->>'county') on conflict(id) do nothing;return new;end;$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','moderator'));$$;
alter table public.profiles enable row level security;alter table public.listings enable row level security;alter table public.messages enable row level security;alter table public.favorites enable row level security;alter table public.payment_events enable row level security;
create policy "Users view own profile and admins view profiles" on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy "Users update own profile" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid() and role='student');
create policy "Active listings public; owners/admins see own" on public.listings for select using(status='active' or seller_id=auth.uid() or public.is_admin());
create policy "Signed-in users create own listings" on public.listings for insert to authenticated with check(seller_id=auth.uid());
create policy "Owners update own listings" on public.listings for update to authenticated using(seller_id=auth.uid() or public.is_admin()) with check(seller_id=auth.uid() or public.is_admin());
create policy "Owners/admins delete listings" on public.listings for delete to authenticated using(seller_id=auth.uid() or public.is_admin());
create policy "Participants read messages" on public.messages for select to authenticated using(sender_id=auth.uid() or recipient_id=auth.uid() or public.is_admin());
create policy "Sender creates message" on public.messages for insert to authenticated with check(sender_id=auth.uid());
create policy "Recipient marks message read" on public.messages for update to authenticated using(recipient_id=auth.uid()) with check(recipient_id=auth.uid());
create policy "Users manage own favorites" on public.favorites for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Admins read payment events" on public.payment_events for select to authenticated using(public.is_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('listing-images','listing-images',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy "Public view listing images" on storage.objects for select using(bucket_id='listing-images');
create policy "Users upload own listing images" on storage.objects for insert to authenticated with check(bucket_id='listing-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users delete own listing images" on storage.objects for delete to authenticated using(bucket_id='listing-images' and (storage.foldername(name))[1]=auth.uid()::text);
-- Assign moderator/admin roles only through trusted Supabase SQL console. Never expose service-role keys to browsers.

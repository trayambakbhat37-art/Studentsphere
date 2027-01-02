-- Reviews shown on the landing page. Safe to run more than once.
-- Each review belongs to a signed-in user. Anyone can read reviews.

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  rating smallint not null check (rating between 1 and 5),
  text text not null check (char_length(btrim(text)) between 1 and 400),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_created_at on public.reviews(created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "Reviews are viewable by everyone" on public.reviews;
create policy "Reviews are viewable by everyone"
  on public.reviews for select
  using (true);

drop policy if exists "Signed-in users can add their own reviews" on public.reviews;
create policy "Signed-in users can add their own reviews"
  on public.reviews for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own reviews" on public.reviews;
create policy "Users can delete their own reviews"
  on public.reviews for delete
  to authenticated
  using (auth.uid() = user_id);

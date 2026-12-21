-- StudySphere Database Schema, RLS Policies, and Storage Setup
-- Run this in the Supabase SQL Editor (or via Supabase CLI).

create extension if not exists "pgcrypto";

-- 1. Helper function for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Tables
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null default '',
  avatar_url text,
  college text not null default '',
  course text not null default '',
  semester text not null default '',
  bio text not null default '',
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text not null default ''
);

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text not null default '',
  subject_id uuid references public.subjects(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.community_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  community_id uuid not null references public.communities(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (user_id, community_id)
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  community_id uuid references public.communities(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  community_id uuid references public.communities(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text not null default '',
  resource_type text not null,
  file_path text,
  external_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null,
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  content_type text not null,
  content_id uuid not null,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- 3. Indexes
create index if not exists idx_posts_user_id on public.posts(user_id);
create index if not exists idx_posts_subject_id on public.posts(subject_id);
create index if not exists idx_posts_community_id on public.posts(community_id);
create index if not exists idx_posts_created_at on public.posts(created_at desc);
create index if not exists idx_comments_post_id on public.comments(post_id);
create index if not exists idx_votes_post_id on public.votes(post_id);
create index if not exists idx_resources_user_id on public.resources(user_id);
create index if not exists idx_resources_subject_id on public.resources(subject_id);
create index if not exists idx_bookmarks_user_id on public.bookmarks(user_id);
create index if not exists idx_notifications_user_id on public.notifications(user_id, is_read, created_at desc);

-- 4. Enable Row Level Security on EVERY table
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.votes enable row level security;
alter table public.resources enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

-- 5. RLS Policies

-- profiles: public read, owner insert/update
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- subjects: public read
create policy "Subjects are viewable by everyone"
  on public.subjects for select
  using (true);

-- communities: public read
create policy "Communities are viewable by everyone"
  on public.communities for select
  using (true);

-- community_members: public read, owner join/leave
create policy "Community memberships are viewable by everyone"
  on public.community_members for select
  using (true);

create policy "Users can join communities as themselves"
  on public.community_members for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can leave communities"
  on public.community_members for delete
  to authenticated
  using (auth.uid() = user_id);

-- posts: public read, owner create/update/delete
create policy "Posts are viewable by everyone"
  on public.posts for select
  using (true);

create policy "Authenticated users can create posts"
  on public.posts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own posts"
  on public.posts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- comments: public read, owner create/delete
create policy "Comments are viewable by everyone"
  on public.comments for select
  using (true);

create policy "Authenticated users can create comments"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own comments"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- votes: public read, owner insert/update/delete
create policy "Votes are viewable by everyone"
  on public.votes for select
  using (true);

create policy "Users can cast their own votes"
  on public.votes for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own votes"
  on public.votes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can remove their own votes"
  on public.votes for delete
  to authenticated
  using (auth.uid() = user_id);

-- resources: public read, owner create/update/delete
create policy "Resources are viewable by everyone"
  on public.resources for select
  using (true);

create policy "Authenticated users can upload resources"
  on public.resources for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own resources"
  on public.resources for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own resources"
  on public.resources for delete
  to authenticated
  using (auth.uid() = user_id);

-- bookmarks: private to owner
create policy "Users can view their own bookmarks"
  on public.bookmarks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own bookmarks"
  on public.bookmarks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
  on public.bookmarks for delete
  to authenticated
  using (auth.uid() = user_id);

-- notifications: private to recipient; authenticated actors can insert
create policy "Users can view their own notifications"
  on public.notifications for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Authenticated users can create notifications"
  on public.notifications for insert
  to authenticated
  with check (auth.uid() = actor_id);

create policy "Users can mark their own notifications read"
  on public.notifications for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- reports: reporter can view & create
create policy "Users can view their own reports"
  on public.reports for select
  to authenticated
  using (auth.uid() = reporter_id);

create policy "Authenticated users can submit reports"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

-- 6. Storage Buckets & Policies
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('study-resources', 'study-resources', false)
on conflict (id) do nothing;

create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users can read study resources"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'study-resources');

create policy "Users can upload study resources to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'study-resources'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own study resources"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'study-resources'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 7. Seed Subjects & Communities
insert into public.subjects (name, description) values
  ('Computer Science', 'Algorithms, data structures, systems, and software engineering.'),
  ('Mathematics', 'Calculus, linear algebra, probability, and discrete math.'),
  ('Physics', 'Mechanics, thermodynamics, electromagnetism, and quantum physics.'),
  ('Engineering', 'CAD, circuits, statics, and engineering design.'),
  ('Biology', 'Cell biology, genetics, anatomy, and biochemistry.'),
  ('Economics', 'Microeconomics, macroeconomics, and econometrics.')
on conflict (name) do nothing;

insert into public.communities (name, description, subject_id)
select 'Algorithms & DS', 'Practice problems, Big-O analysis, and interview prep.', id
from public.subjects where name = 'Computer Science'
on conflict (name) do nothing;

insert into public.communities (name, description, subject_id)
select 'Calculus & Linear Algebra', 'Step-by-step derivations, problem sets, and exam review.', id
from public.subjects where name = 'Mathematics'
on conflict (name) do nothing;

insert into public.communities (name, description, subject_id)
select 'Classical & Modern Physics', 'Formula sheets, lab reports, and conceptual discussions.', id
from public.subjects where name = 'Physics'
on conflict (name) do nothing;

insert into public.communities (name, description, subject_id)
select 'Engineering Design', 'CAD checklists, circuit diagrams, and project critiques.', id
from public.subjects where name = 'Engineering'
on conflict (name) do nothing;

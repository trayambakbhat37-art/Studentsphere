-- Run this AFTER 20261221_studysphere_schema.sql. Safe to run more than once.

-- 1. Create a profile for every new account, even before the email is confirmed.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  suffix text := substr(replace(new.id::text, '-', ''), 1, 8);
  wanted text := coalesce(nullif(trim(meta->>'username'), ''), 'student_' || suffix);
begin
  if exists (select 1 from public.profiles where username = wanted) then
    wanted := wanted || '_' || suffix;
  end if;

  insert into public.profiles (id, username, full_name, college, course, semester, bio, interests)
  values (
    new.id,
    wanted,
    coalesce(meta->>'full_name', ''),
    coalesce(meta->>'college', ''),
    coalesce(meta->>'course', ''),
    coalesce(meta->>'semester', ''),
    coalesce(meta->>'bio', ''),
    case when jsonb_typeof(meta->'interests') = 'array'
      then array(select jsonb_array_elements_text(meta->'interests'))
      else '{}'::text[] end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that already exist without a profile
insert into public.profiles (id, username, full_name)
select u.id,
       'student_' || substr(replace(u.id::text, '-', ''), 1, 12),
       coalesce(u.raw_user_meta_data->>'full_name', '')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

-- 4. Only the database creates notifications, so they cannot be faked.
drop policy if exists "Authenticated users can create notifications" on public.notifications;

create or replace function public.notify_on_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, actor_id, type, reference_id)
  select p.user_id, new.user_id, 'comment', p.id
  from public.posts p
  where p.id = new.post_id and p.user_id <> new.user_id;
  return new;
end;
$$;

drop trigger if exists comments_notify on public.comments;
create trigger comments_notify
  after insert on public.comments
  for each row execute function public.notify_on_comment();

-- 5. Upload limits enforced by the server
update storage.buckets
set file_size_limit = 20971520,
    allowed_mime_types = array[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ]
where id = 'study-resources';

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
where id = 'avatars';

-- NOT VALID: checks new and edited rows without failing on old ones
alter table public.resources drop constraint if exists resources_link_allowed;
alter table public.resources add constraint resources_link_allowed check (
  external_url is null
  or external_url ~ '^https://((www\.)?youtube\.com|youtu\.be|drive\.google\.com|docs\.google\.com)/'
) not valid;

alter table public.resources drop constraint if exists resources_file_in_own_folder;
alter table public.resources add constraint resources_file_in_own_folder check (
  file_path is null or starts_with(file_path, user_id::text || '/')
) not valid;

-- 7 and 8. Shared "helpful" marks and saved posts
create table if not exists public.resource_helpful (
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, resource_id)
);

create table if not exists public.post_saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

alter table public.resource_helpful enable row level security;
alter table public.post_saves enable row level security;

drop policy if exists "Helpful marks are viewable by everyone" on public.resource_helpful;
create policy "Helpful marks are viewable by everyone"
  on public.resource_helpful for select using (true);
drop policy if exists "Users can mark resources helpful" on public.resource_helpful;
create policy "Users can mark resources helpful"
  on public.resource_helpful for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can remove their helpful mark" on public.resource_helpful;
create policy "Users can remove their helpful mark"
  on public.resource_helpful for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Users manage their saved posts" on public.post_saves;
create policy "Users manage their saved posts"
  on public.post_saves for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 10. Editing your own comment
drop policy if exists "Users can update their own comments" on public.comments;
create policy "Users can update their own comments"
  on public.comments for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

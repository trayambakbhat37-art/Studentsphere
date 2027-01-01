-- Lets people replying to a post attach an optional photo or PDF.
-- Files are stored in the existing private "study-resources" bucket under
-- <user-id>/comments/<file>, so the existing bucket limits and RLS policies apply.
-- Safe to run more than once.

alter table public.comments
  add column if not exists attachment_path text,
  add column if not exists attachment_name text;

-- Both attachment columns must be set together, and the file must live in the
-- comment author's own storage folder.
-- NOT VALID: checks new and edited comments without failing on old rows.
alter table public.comments drop constraint if exists comments_attachment_pair;
alter table public.comments add constraint comments_attachment_pair check (
  (attachment_path is null) = (attachment_name is null)
) not valid;

alter table public.comments drop constraint if exists comments_attachment_in_own_folder;
alter table public.comments add constraint comments_attachment_in_own_folder check (
  attachment_path is null or starts_with(attachment_path, user_id::text || '/')
) not valid;

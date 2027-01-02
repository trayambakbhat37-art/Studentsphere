# StudySphere

A study-sharing site for college students. React, TypeScript and Tailwind on the front, Supabase (login, database, file storage) as the backend.

## Setup

1. Create a project at supabase.com.
2. In its SQL Editor, run these in order:
   - `supabase/migrations/20261221_studysphere_schema.sql` (once)
   - `supabase/migrations/20261222_fix_review_issues.sql`
   - `supabase/migrations/20261223_resource_media_types.sql`
   - `supabase/migrations/20270101_comment_attachments.sql`
   - `supabase/migrations/20270102_reviews.sql`
3. In Authentication, URL Configuration, set the Site URL and add these redirect URLs for your site's address (for local use, `http://localhost:5173`):
   - `http://localhost:5173/home`
   - `http://localhost:5173/reset-password`
4. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.

## Run

Needs Node 22.22 or newer.

    npm install
    npm run dev      # local site
    npm run build    # type check and production build

## Moderation

Reported posts appear in the `reports` table. Review them in the Supabase Table Editor.

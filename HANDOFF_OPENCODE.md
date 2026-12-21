# StudySphere — OpenCode Handoff Package

## Project Overview
- **App:** StudySphere (React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + React Router v8 + Supabase)
- **GitHub Repo:** `https://github.com/trayambakbhat37-art/Studentsphere.git` (branch: `main`)
- **Vercel URL:** `https://studentsphere-phi.vercel.app/`

## Supabase Project (Public Client Config Only)
- **Project Ref:** `vzznqpbjruvbpiupwkzl`
- **VITE_SUPABASE_URL:** `https://vzznqpbjruvbpiupwkzl.supabase.co`
- **VITE_SUPABASE_PUBLISHABLE_KEY:** `sb_publishable_XT4FVGe2sqoRxsdKCVrZwA_FwHQnoWK`

> Never commit or expose Supabase service-role/secret keys or database passwords.

## Database Migrations
Located in `supabase/migrations/`:
1. `20261221_studysphere_schema.sql` — Initial schema (`profiles`, `subjects`, `communities`, `community_members`, `posts`, `comments`, `votes`, `resources`, `bookmarks`, `notifications`, `reports`), RLS policies, `avatars` & `study-resources` storage buckets, and seed data.
2. `20261222_fix_review_issues.sql` — Follow-up schema/policy fixes.

## Codebase Structure
- `src/main.tsx` — Mounts `App` only when `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are defined; otherwise renders `"StudySphere isn’t set up yet"`.
- `src/App.tsx` — Wraps `RouterProvider` in `AuthProvider`.
- `src/app/router.tsx` — Public, guest-only (`/login`, `/register`, `/reset-password`), and protected (`/home`, `/saved`, `/explore`, `/upload`, `/notifications`, `/communities`, `/library`, `/profile`) routes.
- `src/lib/supabase.ts` — Supabase client initialization.
- `src/services/` — `authService.ts`, `profileService.ts`, `postService.ts`, `communityService.ts`, `resourceService.ts`, `notificationService.ts`.
- `src/hooks/` — `useAuth.tsx`, `useProfile.ts`, `useSubjects.ts`, `useHighlights.ts`.
- `src/pages/` — `Landing.tsx`, `Login.tsx`, `ProfileForm.tsx`, `ResetPassword.tsx`, `Dashboard.tsx`, `Explore.tsx`, `Upload.tsx`, `Communities.tsx`, `Notifications.tsx`, `Other.tsx`.
- `vercel.json` — SPA rewrite (`/(.*) -> /index.html`).

## Current Status & Known Issues
1. **Local build & preview:** `npm run build` (`tsc --noEmit && vite build`) passes cleanly. Login works locally once email confirmation is disabled or user is confirmed in Supabase Auth.
2. **Vercel deployment (`https://studentsphere-phi.vercel.app/`):** Currently renders `"StudySphere isn’t set up yet"` because `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are not yet configured in Vercel Project Settings → Environment Variables (and redeployed).
3. **Supabase Auth Redirect URLs:** Ensure **Supabase Dashboard → Authentication → URL Configuration** includes:
   - `https://studentsphere-phi.vercel.app/home`
   - `https://studentsphere-phi.vercel.app/reset-password`
   - `http://localhost:5173/home`
   - `http://localhost:5173/reset-password`

## Local Setup Commands
```bash
npm install
cp .env.example .env.local
# Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local
npm run dev
npm run build
```

# My Peace

A calm personal productivity PWA for tasks, notes, focus, and study — with a pixel companion named Stoiz keeping watch.

My Peace brings tasks, notes, motivation, focus sessions, study tools, alarms, reminders, and insights into one quiet workspace. It is designed to feel less like a rigid to-do list and more like a daily companion.

## Features

- **Tasks & agenda** — calendar and week timeline, deadline reminders, and trash recovery
- **Notes & journal** — notes board, daily notes, and journal entries
- **Study Hub** — flashcards, study plans, alarms, and a dedicated Study Hub space
- **Focus & insights** — focus timer, alarm clock, and detailed insights into focus sessions and habits
- **Stoiz** — a pixel companion that keeps you company
- **AI agenda assistant** — optional cloud-backed agenda help
- **Cloud sync** — optional Supabase sync across devices
- **Installable PWA** — offline shell, local persistence, sound settings, and profile controls

## Tech stack

- React 19 + Vite
- Tailwind CSS v4
- Supabase (optional authentication and cloud sync)
- Progressive Web App (manifest + service worker)

## Getting started

### Requirements

- Node.js 20+ (Vite 7 requires Node 20.19+ or 22.12+)
- npm

### Setup

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

The app works locally without Supabase. Cloud sync is optional.

### Optional: Supabase cloud sync

1. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon key:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

2. In your Supabase SQL editor, run `supabase/schema.sql` to create the sync table and row-level security policies.
3. Optionally run `supabase/admin.sql` for the admin overview (update the admin email list before running it for your own project).

### Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — build for production
- `npm run preview` — preview the production build locally

## Project structure

```text
public/            PWA manifest, service worker, icons, and static assets
src/
  components/      UI components and views
  hooks/           Shared React hooks (tasks, reminders, sync, etc.)
  lib/             Utilities and Supabase client
  App.jsx          Main application shell
  index.css        Tailwind CSS entry
supabase/
  schema.sql       Cloud sync table and RLS policies
  admin.sql        Optional admin overview
```

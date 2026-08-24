# Irfanary

An inside-joke dictionary. Type in any word, it gets blended with "irfan",
and you decide what it actually means now.

- **`smile`** → **irfmile** — *don't smile even if the joke is that good, give a
  teardrop from your eye only.*

## How the blend works

See `frontend/src/lib/blend.ts` (duplicated in `backend/src/blend.ts` so the
backend never has to trust a blended word sent by the client):

1. **Overlap blend** — if the end of "irfan" shares letters with the start of
   the word, splice at the overlap: `another` → `irfanother`.
2. **Fallback blend** — otherwise, drop the word's first letter and glue it
   to `irf`: `smile` → `irfmile`.

The meaning is always hand-written by whoever submits the word.

## Project structure

```
irfanary/
├─ frontend/     React + TypeScript (Vite) — deployed to GitHub Pages
├─ backend/      Express + TypeScript — deployed to Render (free tier)
├─ supabase/     SQL to set up the database that stores submitted words
└─ .github/workflows/deploy.yml   builds & publishes frontend on every push
```

## 1. Local development

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm run dev             # runs on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env    # defaults to http://localhost:4000, fine for local dev
npm run dev              # runs on http://localhost:5173
```

Open the printed localhost URL — you should see Irfanary with an empty
dictionary until you add words or run the seed data below.

## 2. Set up the free database (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste in `supabase/schema.sql`, and run it.
3. Optionally also run `supabase/seed.sql` to launch with a few starter words.
4. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role key** (not the anon key) → `SUPABASE_SERVICE_ROLE_KEY`
5. Put both into `backend/.env`.

## 3. Deploy the backend for free (Render)

1. Push this repo to GitHub.
2. On [render.com](https://render.com), click **New → Web Service**, connect
   your repo.
3. Settings:
   - **Root directory**: `backend`
   - **Build command**: `npm install && npm run build`
   - **Start command**: `npm start`
4. Add environment variables (from `backend/.env.example`):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `FRONTEND_ORIGIN` → set to your future GitHub Pages URL, e.g.
     `https://yourusername.github.io`
5. Deploy. Note the resulting URL, e.g. `https://irfanary-api.onrender.com`.

> Render's free tier spins the service down after ~15 minutes of no traffic.
> The first request after that takes ~30 seconds to wake back up — totally
> fine for a fun personal project, just don't expect instant loads if it's
> been idle.

## 4. Deploy the frontend for free (GitHub Pages)

1. In your GitHub repo, go to **Settings → Pages → Source** and choose
   **GitHub Actions**.
2. Go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_API_URL` = your Render backend URL from step 3
3. In `frontend/vite.config.ts`, make sure `base` matches your repo name
   (already set to `/irfanary/` — change it if you name the repo something
   else).
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the
   frontend and publishes it automatically.
5. Your site will be live at `https://yourusername.github.io/irfanary/`.

## Customizing

- Starter words live in `supabase/seed.sql` — edit the meanings to match
  your actual inside jokes with Irfan.
- Colors and fonts are all defined as CSS variables at the top of
  `frontend/src/index.css`.
- The blend algorithm is deliberately simple — tweak `blend.ts` in either
  folder if you want different rules (just keep both copies in sync).

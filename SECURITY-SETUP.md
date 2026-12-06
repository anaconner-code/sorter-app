# Sorter Security Setup — One-Time Walkthrough

Follow these steps **in order**. The order matters: if you turn on Row Level
Security (Step 5) before the new code is deployed, the live app will stop
working until the deploy finishes.

Total time: about 15 minutes.

---

## Step 1 — Make the GitHub repo private (if you haven't already)

1. Go to github.com/anaconner-code/Sorter
2. **Settings** (top tab) → scroll all the way down to **Danger Zone**
3. **Change repository visibility** → **Make private** → type the repo name to confirm

## Step 2 — Create your login account in Supabase

1. Go to supabase.com → open your `sorter` project
2. Left sidebar: **Authentication** → **Users**
3. Click **Add user** → **Create new user**
4. Enter your email and a strong password (save it in your password manager)
5. Check **Auto Confirm User** so you don't have to verify by email
6. Click **Create user**

## Step 3 — Turn OFF public sign-ups (important!)

Without this step, a stranger could create their own account and pass the
"must be logged in" check. We want exactly one user: you.

1. Still in Supabase: **Authentication** → **Sign In / Up** (under Configuration)
2. Find **Allow new users to sign up** and turn it **OFF**
3. Save

## Step 4 — Add environment variables in Vercel

The protected `/api/sort` needs two new variables to verify your login.

1. Go to vercel.com → your `sorter` project → **Settings** → **Environment Variables**
2. Add these two (you already have `ANTHROPIC_API_KEY` there):

   | Name                | Value                                            |
   |---------------------|--------------------------------------------------|
   | `SUPABASE_URL`      | `https://YOUR-PROJECT-REF.supabase.co`           |
   | `SUPABASE_ANON_KEY` | your anon key (Supabase → Project Settings → API → anon/public) |

3. Apply to all environments (Production, Preview, Development)

## Step 5 — Push the new code

From the sorter folder:

```
git add .
git commit -m "Add login, protect API, enable security"
git push
```

Wait for Vercel to finish deploying (a minute or two), then open
sorter-alpha.vercel.app — you should see the new login screen.
**Log in and confirm your tasks load before continuing.**

## Step 6 — Turn on Row Level Security (the actual lock)

This is the step that closes the database to the public. Until now, anyone
with the URL could read and change your data. After this, the database
itself rejects anyone who isn't logged in.

1. Supabase → **SQL Editor** → **New query**
2. Paste ALL of this and click **Run**:

```sql
-- Turn on Row Level Security for both tables.
-- Once on, ALL access is denied unless a policy allows it.
alter table tasks enable row level security;
alter table sessions enable row level security;

-- Allow logged-in users (just you, since sign-ups are off)
-- to do everything: read, add, edit, delete.
create policy "Logged-in users have full access to tasks"
  on tasks for all
  to authenticated
  using (true)
  with check (true);

create policy "Logged-in users have full access to sessions"
  on sessions for all
  to authenticated
  using (true)
  with check (true);
```

3. You should see "Success. No rows returned."

## Step 7 — Verify everything works

1. Open the app in a **private/incognito window** (so you're not logged in)
   → you should see the login screen and nothing else
2. Log in → your tasks should load normally
3. Try the "+" tab with a quick brain dump → sorting should still work
4. On your iPhone PWA: open it, log in once — it will remember you

---

## What this fixed

| Before | After |
|--------|-------|
| Anyone with the URL could read/edit/delete all your tasks | Database rejects everyone who isn't logged in as you |
| Anyone could POST to /api/sort and drain your Anthropic credit | API rejects requests without your login token, caps input at 5,000 characters |
| Public repo exposed code, keys, and family details | Private repo |
| No .gitignore — a future .env file would've been committed | .env and node_modules are now ignored |

## If something goes wrong

- **"Wrong email or password" but it's right** → in Supabase check
  Authentication → Users that your user shows as Confirmed
- **Logged in but no tasks load** → RLS was probably enabled before the new
  code deployed; hard-refresh the app (or re-run Step 5's verification)
- **Need to undo RLS temporarily** → run `alter table tasks disable row level
  security; alter table sessions disable row level security;` in SQL Editor
  (this reopens the database to the public — re-enable as soon as possible)

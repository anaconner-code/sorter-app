# Sorter

A personal task and collection app that sorts "brain transfers" and ideas for me.

I type, say, or photograph anything on my mind, and Sorter splits it into **tasks** (by category), **sessions** (things that need real thinking time), **ideas**, a **wishlist**, **media** to watch or read, and **thinkers** (people I want to follow).

I built it because I've always been a collector: quotes, music, ideas, musings and mostly, to-dos.  Although I don't expect Sorter to be the fix-all, it is the most consistent place that I can turn to for all manner of things, big and tiny, that I want to capture in an organized way.

<img width="250" alt="sorter-brain-dump" src="https://github.com/user-attachments/assets/7e39bed5-d0ce-402d-b4d6-11715c24119c" />
<img width="250" alt="sorter-more-lists" src="https://github.com/user-attachments/assets/e4dedd7c-5edd-47ba-adea-49bce3f7e2c0" />
<img width="250" alt="sorter-today-weather" src="https://github.com/user-attachments/assets/7da1a285-d93d-43c3-946e-5dc1ccc80597" />


## What it does

- **Brain-dump sorting.** Free text or a photo of a handwritten list goes to an AI model, which extracts each item and files it.
- **Triage queue.** Old, untouched items come back up so I decide on them: do, snooze, or let go.
- **Promote an idea.** One tap turns an idea into a task or session.
- **Seasonal themes.** The colors, header photo, quotes and app icon change with the calendar.
- **Daily weather card.** A small look back at the year as it passes.
- **Agent door.** A narrow API so my personal assistant agent can read open items and add new ones. It can't edit, complete or delete.

## How it's built

- **Front end:** React, installable on a phone home screen (PWA)
- **Data:** Supabase (Postgres) with login and row-level security
- **Server:** Vercel serverless functions. The AI call happens server-side, behind a login check, so the API key never reaches the browser.
- **AI:** Anthropic API for sorting text and photos

## How I build it

I'm not an engineer. I build Sorter with an AI coding assistant, mostly Claude Code, and every feature starts as a one-page brief: what it should do, what it must not touch, and how to check it. Those briefs live in [`docs/builds/`](docs/builds/). The rule is one build, one scope. Deferred ideas go to [`docs/BACKLOG.md`](docs/BACKLOG.md).

## Status

A personal project, built for one user (me). Sign-ups are off. It's shared here so people can see how it's made.

---

## Run your own copy

Not packaged for others yet. The full database schema isn't written up here, and the app has grown past the original `tasks` and `sessions` tables. The outline:

1. Create a Supabase project and its tables.
2. Import the repo into Vercel and set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `ANTHROPIC_API_KEY` as environment variables.
3. Create your user in Supabase, turn off public sign-ups, and apply the row-level security policies (see **SECURITY-SETUP.md**).
4. Deploy. On iPhone: Safari → Share → Add to Home Screen.

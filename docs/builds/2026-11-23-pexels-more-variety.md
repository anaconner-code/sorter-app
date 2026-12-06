# Pexels header photos: more variety (2026-11-23)

Ana noticed the Pexels header pictures weren't changing much.

## Cause
`/api/season-image` picked one of six search terms per season and always
asked Pexels for page 1 only (the top 80 matches). Every day therefore drew
from the same few hundred photos, and the width, landscape and darkness
filters cut that pool further.

## Change (api/season-image.js only)
- Ten search terms per season instead of six, same moody, natural look.
- Each day also fetches one deeper results page (2 to 6, picked from the
  date) alongside page 1, and prefers a photo from the deeper page. Page 1
  stays as the fallback when a term has too few results or the deeper call
  fails. Roughly five times as many photos per term are now in reach.
- The response now includes `page` next to `query`, for debugging.
- Unchanged: filters, one stable pick per day, 24h edge cache, soft
  failures. Two Pexels calls a day instead of one (well under the free
  tier's 200 an hour).

Pexels search has no "newest first" sort, so this widens the pool rather
than guaranteeing the newest uploads.

## Not changed
The client still uses Ana's six local photos on even days in autumn.
Christmas (from the day after Thanksgiving), winter and spring to
September pull from Pexels every day.

## Check
`?image=remote` on a preview forces today's Pexels photo; the JSON at
`/api/season-image?season=christmas` shows `query` and `page`.

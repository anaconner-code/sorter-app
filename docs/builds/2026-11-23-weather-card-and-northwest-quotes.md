Title: Weather card and Northwest quotes.

Goal: Ana wants to see the day's weather when she opens Sorter, and to look back on the year ("fall has really creeped up... I didn't even feel it come on"). She also asked for more hopeful header quotes with a Twin Peaks / X-Files "Northwest spooky" feel.

## Weather card (src/WeatherCard.js)

On a wide screen it's a slim column (200px) to the right of the Today list, sticky as the list scrolls, with the year running top to bottom. On a phone it's one line above the list (icon, high / low, conditions, rain chance) that opens to the week, the year strip and the facts when tapped. Ana's ask after the first preview: keep the whole-year view, take up less room. Reads `public.weather_log` for the current year, up to today.

1. **Today:** high / low in Fraunces, a line icon picked from the conditions text, the conditions, and a rain-chance pill. If today's row isn't in yet, the latest row shows, labeled "Yesterday" or with its date.
2. **Last 7 days:** a low-to-high bar per day on a shared scale, colored by temperature. Missing days show as empty tracks.
3. **Year so far:** one thin bar per day, colored by the high (slate blue 30° through sage and mustard to ember at 104°). A dashed line marks the first fall cool front, a solid line marks today. Tap the strip, or focus it and use the arrow keys, to read any day in the caption. By default the caption says when the cool front came.
4. **Facts:** hottest high, coldest low, number of 100° days, first night under 50° after summer.

If the table can't be read or is empty, the card renders nothing.

First cool front = after July, the first day with a high of 75° or under and at least 12° below the previous day (so a rain-cooled afternoon doesn't count). For 2026 that's Oct 16: 72° after 91°.

## Data

`public.weather_log` (day date primary key, location, high_f, low_f, conditions, precip_chance, precip_in, summary, source, timestamps). RLS: logged-in users only.

- Jan 1 to Nov 21, 2026 backfilled from NOAA ACIS daily records (Georgetown Muni AP, Austin Camp Mabry filling gaps). Past days have no rain chance; `conditions` there is from rain amount only (Dry, A few sprinkles, Showers, Rainy, Heavy rain).
- A Claude routine ("Sorter daily weather log") upserts today's row at 5:47 AM Central. Nov 22 is missing.
- The strip restarts each January 1.

## Quotes (src/App.js)

`NORTHWEST_QUOTES`: 37 lines from Twin Peaks, The X-Files, Northern Exposure and Mary Oliver, each read word for word on a quoting page (sources in the comment above the array). `QUOTES` now adds them to every season's list, so they show all year. No existing quote was changed or removed.

## Checks

`CI=true react-scripts build` compiles with no warnings.

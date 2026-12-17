# My first weather app

Weather Buddy is a beginner's first web app. Type a city and see today's weather, what to wear, and whether to take an umbrella or a raincoat.

**Status:** V1–V4 built and tested in the browser (2026-12-18). All PRD features done. Update this line whenever a version is finished.

## Read these first
Each fact lives in one file. This file covers only **how** to build. It doesn't repeat the other two.
- `PRD.md` covers **what** to build: features, versions, look and feel, data, tech rules, out of scope, and the "Done when" tests. It is the source of truth for the product.
- `OUTFIT_RULES.md` has the exact bands, thresholds and items for the outfit and rain advice. It is the source of truth for that logic.
- If code and these documents disagree, the documents win. Ask before changing either document.

## How we work
- **Build one version at a time.** Finish V1 and its tests before starting V2. Don't add features from a later version, or anything that isn't in the PRD, without asking.
- The owner is learning to code. Keep changes small, explain what you did in plain English, and prefer the simple solution over the clever one.
- Don't commit or push unless asked.

## Never break (repeated here on purpose)
These are the PRD's critical tech rules, repeated because this file is always loaded:
- **No server and no Python.** The app must work by double-clicking `index.html`.
- **No frameworks or installs.** Plain HTML, CSS and JavaScript only.

## Building for file://
When `index.html` is double-clicked, it opens as `file://`. So:
- load `app.js` with an ordinary `<script src="app.js"></script>`, not `type="module"`, because modules are blocked over `file://`;
- don't `fetch()` local files; keep all data tables inside `app.js`.
- **Remembering (F8):** use `localStorage`, wrapped in `try`/`catch`, because some browsers block it. If it fails, the app still works; it just doesn't remember. Store only the keys in `STORAGE_KEYS` in `app.js`, never coordinates.
- **Location (F9):** use `navigator.geolocation`. Whether a browser allows it for a file opened by double-click hasn't been confirmed, so every failure must end in a friendly message.

## Open-Meteo API details
The PRD's Data section says what data is used. This section says where to get it.
1. **Geocoding:** `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=10`
   - The search only understands a city name. For "City, Country", search the text before the first comma, and treat the text after the last comma as the country.
   - Ask for 10 matches. With a country, pick the first match whose `country` or `country_code` equals it (ignoring case), or whose code matches the nickname table in `app.js` ("USA" → `us`, "UK" → `gb`). If none matches, show "not found in that country". Never show a city from another country. Without a country, use the first match.
   - The search is fuzzy, so it may return a near-match with a different name ("test" → "Blukbuk, Indonesia"). Always show the found city and country, so the user can see what was matched.
   - **"Did you mean" (F11).** Open-Meteo has no spelling correction, so the app builds its own:
     - **Trust the first search** if a result's name equals what was typed (ignoring case, accents and spaces), it's in the typed country, and it has a population of 100,000 or more. Then there are no extra requests.
     - **Otherwise, search variants in parallel:** the first 3, 4 and 5 letters; the name with each single letter removed; the name with a space inserted at each position (when it has no spaces); and the new name from the renamed-cities table in `app.js`. Ignore requests that fail. Only if all of them fail, report the error as usual.
     - **Keep candidates** within an edit distance of `max(2, length ÷ 3)` that are in the typed country, if one was given.
     - **Score** = 2 × edit distance − log10(population). Lowest wins, so a much bigger city beats a tiny exact-name village.
     - **Show the winner** with a "No exact match" note when its name differs from what was typed, plus the next 3 as clickable choices. If nothing is close enough, show the usual "not found" message.
   - **Flags (F12):** load `https://flagcdn.com/w20/<code>.png` (lowercase two-letter code), because Windows can't display flag emoji. Always show the country name as text too, so it still reads correctly if the image fails.
   - Encode the city name with `encodeURIComponent`, so names like "São Paulo" and "New York" work.
   - An unknown city is **not** reported as an error. The reply simply has no `results` list, so check for that and show the "city not found" message.
2. **Forecast:** `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&timezone=auto&forecast_days=7` with:
   - `current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code`
   - `daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,uv_index_max`
   - `hourly=precipitation_probability` (F10)
- The "feels like" value is the `apparent_temperature` field.
- **Rest of today (F10):** with `timezone=auto`, `current.time` and `hourly.time` are both in the city's local time (e.g. `"2026-12-18T14:15"`). Keep the hourly entries on the same date whose hour is at or after the current hour. Comparing the text directly works, so no `Date` maths is needed.
- Today's chance of rain is the first entry (index 0) of `daily.precipitation_probability_max`.
- Always request °C and km/h (the defaults). Do the °F conversion in the app, so switching units never re-fetches data.
- To show a temperature, convert from the exact value first, then round to a whole number. Never convert a number that has already been rounded.

## Code style
- Mirror `OUTFIT_RULES.md` in one clearly labelled table near the top of `app.js`, so the rules can be changed by editing numbers only.
- Put the weather-code-to-words-and-emoji lookup in one table in `app.js`.
- Write small, named functions, such as `findCity`, `getWeather`, `pickOutfit` and `showError`.
- Comment the *why* in plain English, aimed at a beginner reader.
- Use `async`/`await` with `try`/`catch` around every network call.

## Errors
Follow F4 in `PRD.md`. Show the user only friendly messages, and log the technical details to the console. "City not found" has to be detected from the missing `results` list (see the API details).

## Testing
- The test plan is the "Done when" list in `PRD.md`. For the outfit logic, use the values in PRD test 8.
- To check the app in a browser, open `index.html` directly. A local static server is acceptable only for automated browser testing, and the app must never depend on one.
- Report test results honestly, including anything not checked.

## Keeping the docs in sync
Before starting each version, check `PRD.md`, `CLAUDE.md` and `OUTFIT_RULES.md` for contradictions, duplicates and gaps. When a feature changes, update `PRD.md` first, then this file. See `README.md` for the full rule.

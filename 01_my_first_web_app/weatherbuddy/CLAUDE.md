# My first weather app

Weather Buddy is a beginner's first web app. Type a city and see today's weather, what to wear, and whether to take an umbrella or a raincoat.

**Status:** V1 not started. Update this line whenever a version is finished.

## Read these first
- `PRD.md` sets what to build: features F1 to F10, split into V1, V2 and V3, plus the "Done when" tests. It is the source of truth for scope.
- `OUTFIT_RULES.md` gives the exact temperature bands, thresholds and items for the outfit and rain advice. It is the source of truth for that logic.
- If code and these documents disagree, the documents win. Ask before changing either document.

## How we work
- **Build one version at a time.** Finish V1 and its tests before starting V2. Don't add features from a later version, or anything that isn't in the PRD, without asking.
- The owner is learning to code. Keep changes small, explain what you did in plain English, and prefer the simple solution over the clever one.
- Don't commit or push unless asked.

## Tech rules (do not break)
- Plain **HTML, CSS and JavaScript** only. No frameworks, libraries, npm, bundlers or TypeScript.
- **No server and no Python.** The app must work by double-clicking `index.html`, which opens it as `file://`. So:
  - load `app.js` with an ordinary `<script src="app.js"></script>`, not `type="module"`, because modules are blocked over `file://`;
  - don't `fetch()` local files; keep the data tables inside `app.js`.
- Files: `index.html` (structure), `style.css` (looks) and `app.js` (logic). Don't add more without a reason.
- Icons are emoji. No image files.
- Mobile-friendly layout that works on a phone and a laptop.

## Data: Open-Meteo (free, no API key)
1. **Geocoding:** `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1`. Use the first result and show "City, Country".
   - Encode the city name with `encodeURIComponent`, so names like "São Paulo" and "New York" work.
   - An unknown city is **not** reported as an error. The reply simply has no `results` list, so check for that and show the "city not found" message.
2. **Forecast:** `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&timezone=auto` with:
   - `current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code`
   - `daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,uv_index_max`
   - add `&forecast_days=7`
- Always request °C and km/h (the defaults). Do the °F conversion in the app, so switching units never re-fetches data.
- To show a temperature, convert from the exact value first, then round to a whole number. Never convert a number that has already been rounded.
- "Feels like" is `apparent_temperature`. Don't calculate it ourselves.
- Turn weather codes into words and emoji with one lookup table in `app.js`.
- "Snow" in `OUTFIT_RULES.md` means weather codes 71–77 and 85–86.

## Code style
- Put the outfit thresholds and items in one clearly labelled table near the top of `app.js`, so `OUTFIT_RULES.md` can be mirrored by editing numbers only.
- Write small, named functions, such as `findCity`, `getWeather`, `pickOutfit` and `showError`.
- Comment the *why* in plain English, aimed at a beginner reader.
- Use `async`/`await` with `try`/`catch` around every network call.

## Errors (F4)
Follow F4 in `PRD.md`. Show the user only friendly messages, and log the technical details to the console. Remember that "city not found" has to be detected from the missing `results` list (see Data).

## Testing
- Use the "Done when" list in `PRD.md` as the test plan.
- To check the app in a browser, open `index.html` directly. A local static server is acceptable only for automated browser testing, and the app must never depend on one.
- Test the outfit logic with made-up values from `OUTFIT_RULES.md`, such as feels like 3 °C, feels like 27 °C, and 60% rain with 40 km/h wind.
- Report test results honestly, including anything not checked.

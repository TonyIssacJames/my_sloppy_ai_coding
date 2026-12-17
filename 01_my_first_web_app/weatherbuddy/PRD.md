# Weather Buddy — Product Requirements (PRD)

## Problem
Checking the weather gives me numbers, not decisions. I still have to work out what to wear and whether to take an umbrella or a raincoat.

## Who it's for
Me: a man who wants a quick answer before leaving the house, in any city, and who thinks in °C.

## What it does (one sentence)
Type a city and Weather Buddy shows today's weather and tells you what to wear and whether to take rain gear.

## Features

**Version 1 — the smallest useful app**
- **F1** City search: type a city name, or "City, Country" (e.g. "San Jose, USA"), and press Enter or click Search. With a country, only a city in that country is shown.
- **F2** Current weather: condition (e.g. "Light rain"), temperature, feels-like temperature, humidity, wind speed and today's chance of rain.
- **F3** Rain advice: one clear line, such as "Take an umbrella", "Wear a raincoat" (rain plus strong wind) or "No rain gear needed".
- **F4** Friendly errors: plain messages for a misspelled or unknown city, a city not found in the country typed, no internet, or the weather service being down. The "not found" message suggests checking the spelling or typing just the city name. The page never goes blank.

**Version 2 — the full daily helper**
- **F5** Outfit advice for a man, with an icon next to each item (for example 👕 T-shirt, 🧥 jacket, 🧣 scarf, 🕶️ sunglasses). The base outfit comes from the feels-like temperature, in 6 bands from below 0 °C to 25 °C and above. Add-ons are then added for rain (chance of 40% or more), strong wind (over 30 km/h), snow and high UV. The exact bands, thresholds and items are in `OUTFIT_RULES.md`.
- **F6** 7-day forecast: one row or card per day with the day name, a weather icon, the low and the high.
- **F7** °C / °F switch. °C is the default, and every temperature on the page changes when you switch.

**Version 3 — nice extras**
- **F8** Remember the last city searched and the °C/°F choice, so they are there the next time the page opens. Only a successful typed search is remembered. Your location is never saved.
- **F9** "Use my location" button. The card is labelled "📍 Your location", because Open-Meteo can't turn coordinates into a town name. If location is blocked or unavailable, a friendly message suggests typing a city instead.
- **F10** Hour-by-hour rain chance for the rest of today, in the city's own time, with a summary line ("Rain likely from 3 pm", "Rain likely now" or "Rain unlikely for the rest of today"). "Likely" means 40% or more, the same threshold as the umbrella rule.

**Version 4 — smarter search**
- **F11** "Did you mean": when a search has no exact match, the app shows the most likely city and says so, e.g. "No exact match for 'Pares'. Showing the closest: Paris, 🇫🇷 France". It also offers up to 3 other choices you can click. It handles:
  - typos ("Mandrid" → Madrid, "Londn" → London);
  - missing spaces ("SanJose" → San Jose, "Lasvegas" → Las Vegas);
  - old city names ("Bangalore" → Bengaluru, "Bombay" → Mumbai).
  
  "Most likely" means the closest spelling, with bigger cities preferred: a tiny village called "Pares" loses to Paris. If a country was typed, only cities in that country are suggested.
- **F12** Country always shown with its flag, on the result card and on every suggestion, with the region where it helps tell places apart (e.g. "San Jose, California, 🇺🇸 United States"). The only exception is "📍 Your location", because Open-Meteo can't look up the country from coordinates.

## Data
- Source: **Open-Meteo**, free with no API key.
  - Geocoding API turns a city name into latitude and longitude. When several cities share the name, use the first match and show its country (e.g. "Paris, France").
  - Forecast API gives the current temperature, feels-like (apparent) temperature, humidity, wind speed and gusts, and weather code. For each of the 7 days it gives the high, low, weather code, rain probability and UV index.
- "Feels like" is not calculated by the app. It is Open-Meteo's apparent temperature, which adjusts the air temperature for wind and humidity.
- Weather codes are turned into words and icons by a small lookup table inside the app.
- No accounts and no stored personal data. V3 saves only the city and unit choice in the browser.
- Flags (F12) are small images from **flagcdn.com** (free, no key), because Windows doesn't display flag emoji.

## Look and feel
- One clean page that works on a phone and a laptop.
- The search box is at the top, with the answer ("What to wear / Umbrella?") just below it so it is the first thing you read. The details and forecast come after.
- Large, friendly text, soft colours and emoji icons, so the app needs no image files of its own. The only images are the flags, loaded from flagcdn.com.
- A short "Loading…" message while data is being fetched.

## Tech rules
- Plain HTML, CSS and JavaScript only: `index.html`, `style.css` and `app.js`. No frameworks, build tools or installs.
- **No server and no Python.** Double-click `index.html` and it runs in the browser. The JavaScript calls Open-Meteo directly, and Open-Meteo allows this, so the page is still fully interactive (search, unit switch and live data).
- Keep the code simple and commented so a beginner can follow it.

## Out of scope
- User accounts, logins or a backend server.
- Weather alerts, radar maps or push notifications.
- Advice for anyone other than the man it was written for, and shopping links for clothes.
- Weather sources other than Open-Meteo.
- Publishing the app on the internet (v1 runs locally).

## Done when (hand tests)
1. Double-click `index.html`: the page opens with no errors and no server running.
2. Search **London**: you see the condition, temperature, feels-like, humidity, wind and today's chance of rain, labelled "London, England, 🇬🇧 United Kingdom".
3. Search a rainy city (check a weather site first): the app says to take an umbrella or a raincoat. A dry, sunny city says no rain gear is needed.
4. Search **Xyzqwerty**: a friendly "couldn't find that city" message appears and the page still works.
5. Turn off Wi-Fi and search: a friendly "check your internet connection" message appears.
6. *(V2)* A 7-day forecast shows 7 days, each with a low and a high, and they match Open-Meteo's own website to within 1°.
7. *(V2)* Flip °C → °F: every temperature on the page converts (20 °C shows as 68 °F). Flip back and the original values return.
8. *(V2)* The outfit follows `OUTFIT_RULES.md`. Feels like 3 °C shows 🧥 warm coat and 🧣 scarf. Feels like 27 °C shows 👕 T-shirt, 🩳 shorts and 👟 trainers. A 60% rain chance with 40 km/h wind shows a raincoat, not an umbrella. Check these live with a cold and a hot city, or ask the agent to test the rules with made-up weather values.
9. Search **San Jose, USA**: it shows San Jose, United States. **San Jose, Costa Rica** shows the Costa Rican city. **Bengaluru, India** shows India. **Bangalore, India** shows Bengaluru, 🇮🇳 India, with a note that it's the closest match (V4).
10. *(V3)* Search **Madrid, Spain**, switch to °F and close the page. Reopen it: Madrid shows again in °F.
11. *(V3)* Click **Use my location** and allow it: the weather for "📍 Your location" appears. Click again and block it: a friendly message appears, and nothing about your location is saved.
12. *(V3)* Search **Tokyo**: the hourly rain boxes start at Tokyo's current local hour ("Now") and end at 11 pm, and hours of 40% or more are highlighted.
13. *(V4)* Search **Pares**, **Mandrid** and **Tokio**: each shows Paris 🇫🇷, Madrid 🇪🇸 or Tokyo 🇯🇵, with a "No exact match… showing the closest" note and other choices to click. **SanJose** and **Lasvegas** go straight to San Jose 🇺🇸 and Las Vegas 🇺🇸. There's no note, because only a space was missing.
14. *(V4)* Click one of the other choices (e.g. Pares, 🇦🇬 Antigua and Barbuda): the weather for that place appears.
15. *(V4)* Search **Xyzqwerty**: still the friendly "couldn't find that city" message, because nothing is close enough to suggest.
16. *(V4)* Every city result shows a flag and its country name.

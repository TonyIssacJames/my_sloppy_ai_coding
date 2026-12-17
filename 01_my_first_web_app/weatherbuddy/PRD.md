# Weather Buddy — Product Requirements (PRD)

## Problem
Checking the weather gives me numbers, not decisions. I still have to work out what to wear and whether to take an umbrella or a raincoat.

## Who it's for
Me: a man who wants a quick answer before leaving the house, in any city, and who thinks in °C.

## What it does (one sentence)
Type a city and Weather Buddy shows today's weather and tells you what to wear and whether to take rain gear.

## Features

**Version 1 — the smallest useful app**
- **F1** City search: type a city name and press Enter or click Search.
- **F2** Current weather: condition (e.g. "Light rain"), temperature, feels-like temperature, humidity, wind speed and today's chance of rain.
- **F3** Rain advice: one clear line, such as "Take an umbrella", "Wear a raincoat" (rain plus strong wind) or "No rain gear needed".
- **F4** Friendly errors: plain messages for a misspelled or unknown city, no internet, or the weather service being down. The page never goes blank.

**Version 2 — the full daily helper**
- **F5** Outfit advice for a man, based on the feels-like temperature, rain and wind, with an icon next to each item (for example 👕 T-shirt, 🧥 jacket, 🧣 scarf, 🕶️ sunglasses).
- **F6** 7-day forecast: one row or card per day with the day name, a weather icon, the low and the high.
- **F7** °C / °F switch. °C is the default, and every temperature on the page changes when you switch.

**Version 3 — nice extras**
- **F8** Remember the last city searched and the °C/°F choice, so they are there the next time the page opens.
- **F9** "Use my location" button.
- **F10** Hour-by-hour rain chance for the rest of today ("Rain likely from 3 pm").

## Data
- Source: **Open-Meteo**, free with no API key.
  - Geocoding API turns a city name into latitude and longitude. When several cities share the name, use the first match and show its country (e.g. "Paris, France").
  - Forecast API gives current temperature, feels-like (apparent) temperature, humidity, wind, weather code, today's rain probability, and daily highs and lows for 7 days.
- Weather codes are turned into words and icons by a small lookup table inside the app.
- No accounts and no stored personal data. V3 saves only the city and unit choice in the browser.

## Look and feel
- One clean page that works on a phone and a laptop.
- The search box is at the top, with the answer ("What to wear / Umbrella?") just below it so it is the first thing you read. The details and forecast come after.
- Large, friendly text, soft colours and emoji icons, so the app needs no image files.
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
2. Search **London**: you see the condition, temperature, feels-like, humidity, wind and today's chance of rain, labelled "London, United Kingdom".
3. Search a rainy city (check a weather site first): the app says to take an umbrella or a raincoat. A dry, sunny city says no rain gear is needed.
4. Search **Xyzqwerty**: a friendly "couldn't find that city" message appears and the page still works.
5. Turn off Wi-Fi and search: a friendly "check your internet connection" message appears.
6. *(V2)* A 7-day forecast shows 7 days, each with a low and a high, and they match Open-Meteo's own website to within 1°.
7. *(V2)* Flip °C → °F: every temperature on the page converts (20 °C shows as 68 °F). Flip back and the original values return.
8. *(V2)* Search a cold city (e.g. Oslo in winter) and then a hot one (e.g. Dubai): the outfit advice and icons change sensibly, from a coat and scarf to a T-shirt and sunglasses.

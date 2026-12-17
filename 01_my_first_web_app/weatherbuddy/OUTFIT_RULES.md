# Weather Buddy — Outfit Rules

These are the exact rules behind the outfit advice (F5 in `PRD.md`). The numbers are starting guesses, so change them here as you use the app.
All temperatures are the **feels-like** (apparent) temperature in °C, as supplied by Open-Meteo.

## Step A: base outfit (pick one band)

| Feels like | Outfit |
|---|---|
| 25 °C or more | 👕 T-shirt, 🩳 shorts, 👟 trainers |
| 18 to 24 °C | 👕 T-shirt or polo, 👖 light trousers or chinos |
| 12 to 17 °C | 👔 long-sleeve shirt or 🧶 light sweater, 👖 jeans |
| 5 to 11 °C | 🧥 jacket, 🧶 sweater, 👖 jeans |
| 0 to 4 °C | 🧥 warm coat, 🧣 scarf |
| below 0 °C | 🧥 heavy coat, 🧣 scarf, 🧤 gloves, 🧢 warm hat, 🥾 boots |

Decimals belong to the band below the next boundary: for example, 24.6 °C counts as "18 to 24 °C".

## Step B: add-ons (add every one that applies)

| Condition | Add |
|---|---|
| Today's rain chance is 40% or more, and wind is 30 km/h or less | ☂️ umbrella |
| Today's rain chance is 40% or more, and wind is over 30 km/h | 🧥 raincoat instead of an umbrella |
| Snow: Open-Meteo weather codes 71–77 or 85–86 | 🥾 waterproof boots |
| Wind over 30 km/h, and the rain chance is below 40% | 🧥 windbreaker |
| UV index of 6 or more | 🕶️ sunglasses, 🧢 cap |

"Wind" means the current wind speed or gusts, whichever is higher.
Remove duplicates so the same item never appears twice: for example, below 0 °C already includes boots, so snow doesn't add a second pair.

## Rain line (F3)
- Umbrella add-on applies: "Take an umbrella ☂️"
- Raincoat add-on applies: "Wear a raincoat 🧥, it's too windy for an umbrella"
- Otherwise: "No rain gear needed today 😎"

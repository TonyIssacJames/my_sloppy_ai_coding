// Weather Buddy — Version 2 (F1 to F7 in PRD.md)
// Plain JavaScript, no libraries. It works when index.html is opened by double-click.

// =====================================================================
// OUTFIT RULES: a copy of OUTFIT_RULES.md, written as data.
// To tune the advice, change the numbers or items here, and keep OUTFIT_RULES.md in step.
// All temperatures are the "feels like" temperature in °C.
// =====================================================================

// Thresholds for the add-ons (Step B) and the rain line
const OUTFIT_THRESHOLDS = {
  rainChanceAtLeast: 40, // % chance today: at or above this, you need rain gear
  windyOverKmh: 30,      // km/h: above this an umbrella is useless, so wear a raincoat
  uvAtLeast: 6           // UV index: at or above this, bring sunglasses and a cap
};

// Step A: base outfit. The bands are checked from top to bottom, and the first one whose
// minimum the feels-like temperature reaches is used. Because the check is "at least",
// decimals fall into the lower band: 24.6 °C is below 25, so it counts as "18 to 24 °C".
// "key" says which part of the body an item covers. It stops the same thing appearing twice.
const OUTFIT_BANDS = [
  { minFeelsLike: 25, items: [          // 25 °C or more
    { key: "top",   emoji: "👕", name: "T-shirt" },
    { key: "legs",  emoji: "🩳", name: "Shorts" },
    { key: "shoes", emoji: "👟", name: "Trainers" }
  ]},
  { minFeelsLike: 18, items: [          // 18 to 24 °C
    { key: "top",  emoji: "👕", name: "T-shirt or polo" },
    { key: "legs", emoji: "👖", name: "Light trousers or chinos" }
  ]},
  { minFeelsLike: 12, items: [          // 12 to 17 °C
    { key: "top",  emoji: "👔", name: "Long-sleeve shirt or light sweater" },
    { key: "legs", emoji: "👖", name: "Jeans" }
  ]},
  { minFeelsLike: 5, items: [           // 5 to 11 °C
    { key: "outer", emoji: "🧥", name: "Jacket" },
    { key: "top",   emoji: "🧶", name: "Sweater" },
    { key: "legs",  emoji: "👖", name: "Jeans" }
  ]},
  { minFeelsLike: 0, items: [           // 0 to 4 °C
    { key: "outer", emoji: "🧥", name: "Warm coat" },
    { key: "neck",  emoji: "🧣", name: "Scarf" }
  ]},
  { minFeelsLike: -Infinity, items: [   // below 0 °C
    { key: "outer", emoji: "🧥", name: "Heavy coat" },
    { key: "neck",  emoji: "🧣", name: "Scarf" },
    { key: "hands", emoji: "🧤", name: "Gloves" },
    { key: "head",  emoji: "🧢", name: "Warm hat" },
    { key: "boots", emoji: "🥾", name: "Boots" }
  ]}
];

// Step B: add-ons, added on top of the base outfit when their condition applies
const OUTFIT_ADDONS = {
  umbrella:    { key: "umbrella",    emoji: "☂️", name: "Umbrella" },
  raincoat:    { key: "raincoat",    emoji: "🧥", name: "Raincoat" },
  snowBoots:   { key: "boots",       emoji: "🥾", name: "Waterproof boots" },
  windbreaker: { key: "windbreaker", emoji: "🧥", name: "Windbreaker" },
  sunglasses:  { key: "sunglasses",  emoji: "🕶️", name: "Sunglasses" },
  cap:         { key: "cap",         emoji: "🧢", name: "Cap" }
};

// Open-Meteo weather codes that mean snow (OUTFIT_RULES.md, Step B)
const SNOW_CODES = [71, 73, 75, 77, 85, 86];

// =====================================================================
// WEATHER CODES: Open-Meteo sends a number. This table turns it into words and an emoji.
// =====================================================================
const WEATHER_CODES = {
  0:  { text: "Clear sky",               emoji: "☀️" },
  1:  { text: "Mainly clear",            emoji: "🌤️" },
  2:  { text: "Partly cloudy",           emoji: "⛅" },
  3:  { text: "Overcast",                emoji: "☁️" },
  45: { text: "Fog",                     emoji: "🌫️" },
  48: { text: "Freezing fog",            emoji: "🌫️" },
  51: { text: "Light drizzle",           emoji: "🌦️" },
  53: { text: "Drizzle",                 emoji: "🌦️" },
  55: { text: "Heavy drizzle",           emoji: "🌧️" },
  56: { text: "Light freezing drizzle",  emoji: "🌧️" },
  57: { text: "Freezing drizzle",        emoji: "🌧️" },
  61: { text: "Light rain",              emoji: "🌦️" },
  63: { text: "Rain",                    emoji: "🌧️" },
  65: { text: "Heavy rain",              emoji: "🌧️" },
  66: { text: "Light freezing rain",     emoji: "🌧️" },
  67: { text: "Freezing rain",           emoji: "🌧️" },
  71: { text: "Light snow",              emoji: "🌨️" },
  73: { text: "Snow",                    emoji: "🌨️" },
  75: { text: "Heavy snow",              emoji: "❄️" },
  77: { text: "Snow grains",             emoji: "🌨️" },
  80: { text: "Light showers",           emoji: "🌦️" },
  81: { text: "Showers",                 emoji: "🌧️" },
  82: { text: "Heavy showers",           emoji: "⛈️" },
  85: { text: "Light snow showers",      emoji: "🌨️" },
  86: { text: "Snow showers",            emoji: "❄️" },
  95: { text: "Thunderstorm",            emoji: "⛈️" },
  96: { text: "Thunderstorm with hail",  emoji: "⛈️" },
  99: { text: "Severe thunderstorm with hail", emoji: "⛈️" }
};

// =====================================================================
// COUNTRY NICKNAMES (F1): common ways people type a country, mapped to the
// two-letter code Open-Meteo uses. Full names ("India") and codes ("in") already
// work without being listed here. Add more nicknames if you need them.
// =====================================================================
const COUNTRY_NICKNAMES = {
  "usa": "us", "u.s.": "us", "u.s.a.": "us", "america": "us",
  "united states of america": "us",
  "uk": "gb", "u.k.": "gb", "britain": "gb", "great britain": "gb",
  "england": "gb", "scotland": "gb", "wales": "gb", "northern ireland": "gb",
  "uae": "ae", "emirates": "ae",
  "holland": "nl", "south korea": "kr", "korea": "kr", "russia": "ru"
};

// =====================================================================
// FRIENDLY MESSAGES (F4): the only error text the user ever sees.
// =====================================================================
const MESSAGES = {
  empty:       "Please type a city name first.",
  notFound:    (city) => `Hmm, I couldn't find a city called "${city}". Check the spelling, or try just the city name (for example: Madrid).`,
  notInCountry: (city, country) => `Hmm, I couldn't find "${city}" in ${country}. Check the spelling, or try another name for the city (for example: Bengaluru instead of Bangalore).`,
  offline:     "I can't reach the internet. Please check your connection and try again.",
  serviceDown: "The weather service isn't answering right now. Please try again in a minute.",
  loading:     "Loading…"
};

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL  = "https://api.open-meteo.com/v1/forecast";

// What the page is currently showing. Kept so the °C/°F switch can redraw
// the page without asking Open-Meteo again.
let currentUnit = "C";   // "C" or "F"; °C is the default (F7)
let lastResult = null;   // { label, weather } from the last successful search

// Grab the parts of the page we update. "$" is just a short name for "find by id".
const $ = (id) => document.getElementById(id);

// A small error type that remembers WHICH friendly message to show.
class WeatherError extends Error {
  constructor(kind, details) {
    super(details || kind);
    this.kind = kind; // "notFound", "notInCountry", "offline" or "serviceDown"
  }
}

// ---------------------------------------------------------------------
// Network helpers
// ---------------------------------------------------------------------

// Fetch a URL and return its JSON. Every network problem becomes a WeatherError,
// so the rest of the code only has to deal with one kind of error.
async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch (networkProblem) {
    // fetch() only throws when the request couldn't be sent at all (usually no internet).
    throw new WeatherError("offline", networkProblem.message);
  }

  if (!response.ok) {
    // The service answered, but with an error code such as 500.
    throw new WeatherError("serviceDown", `HTTP ${response.status} from ${url}`);
  }

  try {
    return await response.json();
  } catch (badJson) {
    throw new WeatherError("serviceDown", "Response was not valid JSON");
  }
}

// F1: split what was typed into a city and an optional country.
// Open-Meteo's search only understands city names, so "San Jose, USA" must be split.
// The city is the part before the first comma; the country is the part after the last
// comma, so "Portland, Oregon, USA" gives "Portland" and "USA".
function splitCityAndCountry(text) {
  const parts = text.split(",").map((part) => part.trim());
  const city = parts[0];
  const country = parts.length > 1 ? parts[parts.length - 1] : "";
  return { city, country };
}

// Does an Open-Meteo result belong to the country that was typed?
// Accepts the full name ("India"), the code ("IN") or a nickname ("USA").
function isInCountry(place, typedCountry) {
  const typed = typedCountry.toLowerCase();
  const code = (place.country_code || "").toLowerCase();
  return typed === (place.country || "").toLowerCase() ||
         typed === code ||
         COUNTRY_NICKNAMES[typed] === code;
}

// F1: turn "City" or "City, Country" into a place with coordinates.
async function findCity(searchText) {
  const { city, country } = splitCityAndCountry(searchText);

  // encodeURIComponent makes names like "São Paulo" or "New York" safe to put in a URL.
  // We ask for 10 matches because many cities share a name (San Jose is in the USA,
  // Costa Rica and the Philippines), and the typed country tells us which one is meant.
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;
  const data = await fetchJson(url);

  // Open-Meteo doesn't report "not found" as an error: the reply just has no "results" list.
  if (!data.results || data.results.length === 0) {
    throw new WeatherError("notFound", `No results for "${city}"`);
  }

  let place = data.results[0]; // no country typed: the best match comes first
  if (country) {
    place = data.results.find((result) => isInCountry(result, country));
    if (!place) {
      // Never show a city from the wrong country: say so instead.
      const error = new WeatherError("notInCountry", `No "${city}" in "${country}"`);
      error.searchCity = city;
      error.searchCountry = country;
      throw error;
    }
  }
  return {
    label: place.country ? `${place.name}, ${place.country}` : place.name,
    latitude: place.latitude,
    longitude: place.longitude
  };
}

// F2 and F6: get the weather for a place. Asks for °C and km/h (Open-Meteo's defaults).
async function getWeather(latitude, longitude) {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
    "&timezone=auto&forecast_days=7" +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code" +
    "&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,uv_index_max";
  const data = await fetchJson(url);

  // If the parts we rely on are missing, treat it as the service misbehaving.
  if (!data.current || !data.daily || !Array.isArray(data.daily.time)) {
    throw new WeatherError("serviceDown", "Forecast reply is missing 'current' or 'daily'");
  }
  return data;
}

// ---------------------------------------------------------------------
// Decisions
// ---------------------------------------------------------------------

function isMissing(value) {
  return value === null || value === undefined;
}

// Collect the few numbers the advice depends on, all in one place.
// "Wind" is the current wind speed or gusts, whichever is higher (OUTFIT_RULES.md).
function getConditions(weather) {
  const now = weather.current;
  const today = 0; // index 0 of every daily list is today
  return {
    feelsLike:  now.apparent_temperature,
    rainChance: weather.daily.precipitation_probability_max[today],
    wind:       Math.max(now.wind_speed_10m || 0, now.wind_gusts_10m || 0),
    // Snow counts if it is snowing now OR snow is expected at some point today.
    isSnow:     SNOW_CODES.includes(now.weather_code) ||
                SNOW_CODES.includes(weather.daily.weather_code[today]),
    uvMax:      weather.daily.uv_index_max[today] // the day's highest UV value
  };
}

// The rain and wind tests are shared by the rain line (F3) and the outfit (F5).
function isRainy(conditions) {
  return !isMissing(conditions.rainChance) &&
         conditions.rainChance >= OUTFIT_THRESHOLDS.rainChanceAtLeast;
}

function isWindy(conditions) {
  return conditions.wind > OUTFIT_THRESHOLDS.windyOverKmh;
}

// F3: the one-line rain advice ("Rain line" in OUTFIT_RULES.md).
function pickRainAdvice(conditions) {
  if (isMissing(conditions.rainChance)) {
    return "🤷 No rain forecast available for today";
  }
  if (isRainy(conditions)) {
    return isWindy(conditions)
      ? "🧥 Wear a raincoat, it's too windy for an umbrella"
      : "☂️ Take an umbrella";
  }
  return "😎 No rain gear needed today";
}

// F5 Step A: the base outfit for the feels-like temperature.
function pickBaseOutfit(feelsLike) {
  return OUTFIT_BANDS.find((band) => feelsLike >= band.minFeelsLike).items;
}

// F5 Step B: every add-on whose condition applies.
function pickAddOns(conditions) {
  const rainy = isRainy(conditions);
  const windy = isWindy(conditions);
  const addOns = [];

  if (rainy && !windy) addOns.push(OUTFIT_ADDONS.umbrella);
  if (rainy && windy)  addOns.push(OUTFIT_ADDONS.raincoat);
  if (conditions.isSnow) addOns.push(OUTFIT_ADDONS.snowBoots);
  if (windy && !rainy) addOns.push(OUTFIT_ADDONS.windbreaker);
  if (!isMissing(conditions.uvMax) && conditions.uvMax >= OUTFIT_THRESHOLDS.uvAtLeast) {
    addOns.push(OUTFIT_ADDONS.sunglasses, OUTFIT_ADDONS.cap);
  }
  return addOns;
}

// F5: the full outfit = base + add-ons, without duplicates.
// If two items share a key (e.g. "Boots" and "Waterproof boots"), the first one is kept.
function pickOutfit(conditions) {
  const outfit = [];
  for (const item of [...pickBaseOutfit(conditions.feelsLike), ...pickAddOns(conditions)]) {
    const alreadyThere = outfit.some((chosen) => chosen.key === item.key);
    if (!alreadyThere) outfit.push(item);
  }
  return outfit;
}

// Look up the words and emoji for a weather code, with a fallback for unknown codes.
function describeWeather(code) {
  return WEATHER_CODES[code] || { text: "Unknown conditions", emoji: "🌡️" };
}

// ---------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------

// F7: show a temperature in the chosen unit. Convert the EXACT value first, then round,
// so 20 °C always shows as 68 °F and switching back always gives the original number.
function formatTemp(celsius) {
  if (isMissing(celsius)) return "–";
  const value = currentUnit === "F" ? celsius * 9 / 5 + 32 : celsius;
  return `${Math.round(value)} °${currentUnit}`;
}

// "2026-12-18" -> "Today" for the first day, then "Sat", "Sun", ...
// The date is built from its parts so the day name is never shifted by time zones.
function dayName(isoDate, index) {
  if (index === 0) return "Today";
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", { weekday: "short" });
}

// ---------------------------------------------------------------------
// Showing things on the page
// ---------------------------------------------------------------------

function showStatus(message, isError) {
  const status = $("status");
  status.textContent = message;
  status.classList.toggle("error", Boolean(isError));
  status.hidden = false;
}

function hideStatus() {
  $("status").hidden = true;
}

// F4: show a friendly message and keep the technical details in the console.
function showError(error) {
  console.error("Weather Buddy problem:", error);
  $("result").hidden = true;

  let message = MESSAGES.serviceDown; // safe default for anything unexpected
  if (error.kind === "notFound")          message = MESSAGES.notFound(error.city);
  else if (error.kind === "notInCountry") message = MESSAGES.notInCountry(error.searchCity, error.searchCountry);
  else if (error.kind === "offline")      message = MESSAGES.offline;

  showStatus(message, true);
}

// F5: one chip per item, icon first, then the name.
function showOutfit(items) {
  const list = $("outfit");
  list.textContent = ""; // clear the previous city's outfit
  for (const item of items) {
    const li = document.createElement("li");
    const icon = document.createElement("span");
    icon.className = "outfit-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = item.emoji;
    li.append(icon, item.name);
    list.append(li);
  }
}

// F6: one row per day: day name, weather icon, low and high.
function showForecast(daily) {
  const list = $("forecast");
  list.textContent = "";
  daily.time.forEach((date, i) => {
    const li = document.createElement("li");

    const day = document.createElement("span");
    day.className = "forecast-day";
    day.textContent = dayName(date, i);

    const description = describeWeather(daily.weather_code[i]);
    const icon = document.createElement("span");
    icon.className = "forecast-icon";
    icon.title = description.text;
    icon.textContent = description.emoji;

    const temps = document.createElement("span");
    temps.className = "forecast-temps";
    const low = document.createElement("span");
    low.className = "forecast-low";
    low.textContent = `Low ${formatTemp(daily.temperature_2m_min[i])}`;
    const high = document.createElement("span");
    high.className = "forecast-high";
    high.textContent = `High ${formatTemp(daily.temperature_2m_max[i])}`;
    temps.append(low, " · ", high);

    li.append(day, icon, temps);
    list.append(li);
  });
}

// Draw the whole result card from the last search. Called after a search,
// and again whenever the °C/°F switch changes.
function render() {
  if (!lastResult) return;
  const { label, weather } = lastResult;
  const now = weather.current;
  const conditions = getConditions(weather);
  const description = describeWeather(now.weather_code);

  $("place").textContent = label;
  $("rain-advice").textContent = pickRainAdvice(conditions);
  showOutfit(pickOutfit(conditions));

  $("condition-emoji").textContent = description.emoji;
  $("condition-text").textContent = description.text;
  $("temperature").textContent = formatTemp(now.temperature_2m);
  $("feels-like").textContent = formatTemp(now.apparent_temperature);
  $("humidity").textContent = `${Math.round(now.relative_humidity_2m)} %`;
  // Wind stays in km/h in both units: the PRD only asks for temperatures to switch.
  $("wind").textContent = `${Math.round(now.wind_speed_10m)} km/h (gusts ${Math.round(now.wind_gusts_10m)})`;
  $("rain-chance").textContent =
    isMissing(conditions.rainChance) ? "Not available" : `${conditions.rainChance} %`;

  showForecast(weather.daily);

  hideStatus();
  $("result").hidden = false;
}

// F7: switch units and redraw. No new request to Open-Meteo is needed.
function setUnit(unit) {
  currentUnit = unit;
  for (const [id, value] of [["unit-c", "C"], ["unit-f", "F"]]) {
    const button = $(id);
    const isActive = value === unit;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }
  render();
}

// ---------------------------------------------------------------------
// The search: runs when you press Enter or click Search
// ---------------------------------------------------------------------

async function handleSearch(event) {
  event.preventDefault(); // stop the form from reloading the page

  const cityName = $("city-input").value.trim();
  // Also catches text like ", India" where the city part is missing.
  if (splitCityAndCountry(cityName).city === "") {
    $("result").hidden = true;
    showStatus(MESSAGES.empty, true);
    return;
  }

  const button = $("search-button");
  button.disabled = true; // prevents a second search starting while this one runs
  showStatus(MESSAGES.loading, false);

  try {
    const place = await findCity(cityName);
    const weather = await getWeather(place.latitude, place.longitude);
    lastResult = { label: place.label, weather };
    render();
  } catch (error) {
    error.city = cityName; // lets the "not found" message repeat what was typed
    showError(error);
  } finally {
    button.disabled = false;
  }
}

$("search-form").addEventListener("submit", handleSearch);
$("unit-c").addEventListener("click", () => setUnit("C"));
$("unit-f").addEventListener("click", () => setUnit("F"));

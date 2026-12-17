// Weather Buddy — Version 4 (F1 to F12 in PRD.md)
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
// RENAMED CITIES (F11): old or English names that Open-Meteo doesn't know,
// mapped to the name it does know. Keys are lowercase with no spaces or accents.
// Add more if you find one that fails.
// =====================================================================
const RENAMED_CITIES = {
  "bangalore": "Bengaluru", "bombay": "Mumbai", "madras": "Chennai",
  "calcutta": "Kolkata", "poona": "Pune", "mysore": "Mysuru",
  "baroda": "Vadodara", "trivandrum": "Thiruvananthapuram", "gurgaon": "Gurugram",
  "peking": "Beijing", "canton": "Guangzhou", "saigon": "Ho Chi Minh City",
  "rangoon": "Yangon", "kiev": "Kyiv", "constantinople": "Istanbul",
  "leningrad": "Saint Petersburg", "stpetersburg": "Saint Petersburg"
};

// =====================================================================
// SEARCH TUNING (F11): when to trust the first answer, and how much to suggest.
// =====================================================================
const SEARCH_TUNING = {
  trustPopulation: 100000,  // an exact-name match this big is trusted without extra searches
  maxAlternatives: 3,       // how many "Not the one you meant?" choices to show
  maxLengthForVariants: 20  // longer names skip letter-by-letter guessing (too many requests)
};

// =====================================================================
// FRIENDLY MESSAGES (F4): the only error text the user ever sees.
// =====================================================================
const MESSAGES = {
  empty:       "Please type a city name first.",
  notFound:    (city) => `Hmm, I couldn't find a city called "${city}", or anything close to it. Check the spelling, or try just the city name (for example: Madrid).`,
  notInCountry: (city, country) => `Hmm, I couldn't find "${city}", or anything close to it, in ${country}. Check the spelling, or try just the city name.`,
  offline:     "I can't reach the internet. Please check your connection and try again.",
  serviceDown: "The weather service isn't answering right now. Please try again in a minute.",
  loading:     "Loading…",
  // F9: messages for "Use my location"
  locating:            "Finding your location…",
  locationUnsupported: "This browser can't share your location. Please type a city instead.",
  locationDenied:      "Location access was blocked. Allow it in your browser settings, or type a city instead.",
  locationFailed:      "I couldn't work out where you are. Please try again, or type a city instead."
};

// F8: names under which the browser remembers your choices (localStorage).
// Only the typed city and the unit are saved, never your location (PRD: no personal data).
const STORAGE_KEYS = {
  lastCity: "weatherBuddy.lastCity",
  unit:     "weatherBuddy.unit"
};

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL  = "https://api.open-meteo.com/v1/forecast";

// What the page is currently showing. Kept so the °C/°F switch can redraw
// the page without asking Open-Meteo again.
let currentUnit = "C";   // "C" or "F"; °C is the default (F7)
let lastResult = null;   // { place, weather } from the last successful search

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

// ---------------------------------------------------------------------
// "Did you mean" helpers (F11)
// ---------------------------------------------------------------------

// Make names comparable: "São José" and "sanjose" both become "saojose"/"sanjose".
// Removes accents, spaces, dashes and capitals.
function normalizeName(name) {
  return (name || "")
    .normalize("NFD").replace(/\p{M}/gu, "")   // "ã" -> "a"
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");            // drop spaces and punctuation
}

// Edit distance: how many single-letter changes turn one word into another.
// "pares" -> "paris" is 1 (change e to i). "mandrid" -> "madrid" is 1 (remove n).
function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      current.push(Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + change));
    }
    previous = current;
  }
  return previous[b.length];
}

// Guesses at what was meant, to send to Open-Meteo as extra searches.
// "Pares" -> "Par", "Pare", "ares", "Pres", ... "Pa res", ...
function spellingVariants(city) {
  const variants = new Set([city]);
  for (const n of [3, 4, 5]) {
    if (city.length > n) variants.add(city.slice(0, n));        // first letters: "Mandrid" -> "Man", "Mand", "Mandr"
  }
  if (city.length <= SEARCH_TUNING.maxLengthForVariants) {
    for (let i = 0; i < city.length; i++) {
      variants.add(city.slice(0, i) + city.slice(i + 1));         // one letter removed: "Mandrid" -> "Madrid"
    }
    if (!city.includes(" ")) {
      for (let i = 2; i < city.length - 1; i++) {
        variants.add(city.slice(0, i) + " " + city.slice(i));     // a space added: "SanJose" -> "San Jose"
      }
    }
  }
  const newName = RENAMED_CITIES[normalizeName(city)];
  if (newName) variants.add(newName);                             // old name: "Bangalore" -> "Bengaluru"
  return [...variants].filter((v) => v.trim().length >= 2);
}

// Run many searches at once and pool every result (each place only once).
// A failed search is skipped; only if ALL of them fail is it reported.
async function searchManyNames(names) {
  const urls = names.map((name) =>
    `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=10&language=en&format=json`);
  const replies = await Promise.allSettled(urls.map(fetchJson));
  if (replies.every((reply) => reply.status === "rejected")) throw replies[0].reason;

  const byId = new Map();
  for (const reply of replies) {
    if (reply.status !== "fulfilled") continue;
    for (const place of reply.value.results || []) byId.set(place.id, place);
  }
  return [...byId.values()];
}

// How far a place's name is from what was typed (counting old city names as a match).
function nameDistance(place, typedCity) {
  const name = normalizeName(place.name);
  let distance = editDistance(normalizeName(typedCity), name);
  const newName = RENAMED_CITIES[normalizeName(typedCity)];
  if (newName) distance = Math.min(distance, editDistance(normalizeName(newName), name));
  return distance;
}

// Lower is better: close spelling first, then bigger cities.
// Each letter wrong costs 2 points; each x10 in population saves 1 point. So a city
// 100 times bigger is worth one extra typo: Paris (2 million) beats the village "Pares" (575).
function matchScore(place, typedCity) {
  return 2 * nameDistance(place, typedCity) - Math.log10((place.population || 0) + 1);
}

// Turn an Open-Meteo result into the place object the rest of the app uses.
function toPlace(result) {
  return {
    name: result.name,
    region: result.admin1 && result.admin1 !== result.name ? result.admin1 : "",
    country: result.country || (result.country_code || "").toUpperCase(),
    countryCode: (result.country_code || "").toLowerCase(),
    latitude: result.latitude,
    longitude: result.longitude
  };
}

// F1 + F11: turn "City" or "City, Country" into a place with coordinates.
// Returns the best place, plus "correctedFrom" (if the name differs from what was typed)
// and up to 3 "alternatives" the user can click instead.
async function findCity(searchText) {
  const { city, country } = splitCityAndCountry(searchText);
  const inTypedCountry = (result) => !country || isInCountry(result, country);

  // Step 1: the normal search. encodeURIComponent makes "São Paulo" safe in a URL.
  const data = await fetchJson(
    `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=10&language=en&format=json`);
  const firstResults = (data.results || []).filter(inTypedCountry);

  // Step 2: if there's an exact-name match that is a real city (100,000+ people),
  // trust it. Other places with the same name are offered as alternatives.
  const exact = firstResults.filter((r) => normalizeName(r.name) === normalizeName(city));
  const trusted = exact.find((r) => (r.population || 0) >= SEARCH_TUNING.trustPopulation);
  if (trusted) {
    return {
      ...toPlace(trusted),
      correctedFrom: null,
      alternatives: exact.filter((r) => r !== trusted).slice(0, SEARCH_TUNING.maxAlternatives).map(toPlace)
    };
  }

  // Step 3: no confident match, so search for spelling variants and rank everything.
  const pool = await searchManyNames(spellingVariants(city));
  const maxDistance = Math.max(2, Math.floor(normalizeName(city).length / 3));
  const ranked = pool
    .filter(inTypedCountry)
    .filter((r) => nameDistance(r, city) <= maxDistance)
    .sort((a, b) => matchScore(a, city) - matchScore(b, city));

  if (ranked.length === 0) {
    // Nothing close enough to suggest.
    if (country) {
      // Never show a city from the wrong country: say so instead.
      const error = new WeatherError("notInCountry", `No "${city}" in "${country}"`);
      error.searchCity = city;
      error.searchCountry = country;
      throw error;
    }
    throw new WeatherError("notFound", `No results for "${city}"`);
  }

  const best = ranked[0];
  const isDifferentName = normalizeName(best.name) !== normalizeName(city);
  return {
    ...toPlace(best),
    correctedFrom: isDifferentName ? city : null,
    alternatives: ranked.slice(1, 1 + SEARCH_TUNING.maxAlternatives).map(toPlace)
  };
}

// F9: ask the browser where the device is. The browser asks the user for permission first.
// getCurrentPosition uses "callbacks", so it is wrapped in a Promise to allow "await".
function findMyLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new WeatherError("locationUnsupported", "navigator.geolocation is missing"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({
        name: "📍 Your location", // Open-Meteo can't turn coordinates into a town or country
        alternatives: [],
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      }),
      (problem) => {
        // problem.code 1 means the user (or the browser) said no
        const kind = problem.code === 1 ? "locationDenied" : "locationFailed";
        reject(new WeatherError(kind, problem.message));
      },
      { timeout: 10000, maximumAge: 10 * 60 * 1000 } // give up after 10 s; a 10-minute-old fix is fine
    );
  });
}

// F2, F6 and F10: get the weather for a place. Asks for °C and km/h (Open-Meteo's defaults).
async function getWeather(latitude, longitude) {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
    "&timezone=auto&forecast_days=7" +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code" +
    "&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,uv_index_max" +
    "&hourly=precipitation_probability";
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

// F10: the rain chance for each hour left today, in the city's own time.
// Open-Meteo gives times like "2026-12-18T15:00" in the city's time zone, and
// current.time is "now" in the same zone, so plain text comparison works.
function getRestOfTodayRain(weather) {
  if (!weather.hourly || !Array.isArray(weather.hourly.time)) return [];
  const nowTime = weather.current.time;       // e.g. "2026-12-18T14:15"
  const today = nowTime.slice(0, 10);         // "2026-12-18"
  const thisHour = nowTime.slice(0, 13);      // "2026-12-18T14"
  const hours = [];
  weather.hourly.time.forEach((time, i) => {
    if (time.slice(0, 10) === today && time.slice(0, 13) >= thisHour) {
      hours.push({ time, chance: weather.hourly.precipitation_probability[i] });
    }
  });
  return hours;
}

// "2026-12-18T15:00" -> "3 pm"
function hourLabel(isoTime) {
  const hour = Number(isoTime.slice(11, 13));
  const suffix = hour < 12 ? "am" : "pm";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${suffix}`;
}

// F10: one summary line, using the same "likely" threshold as the umbrella rule.
function pickRainSummary(hours) {
  // Don't guess "unlikely" when Open-Meteo sent no numbers at all.
  if (hours.every((h) => isMissing(h.chance))) return "🤷 No hourly rain forecast available";
  const firstWet = hours.find((h) => !isMissing(h.chance) && h.chance >= OUTFIT_THRESHOLDS.rainChanceAtLeast);
  if (!firstWet) return "🌤️ Rain unlikely for the rest of today";
  if (firstWet === hours[0]) return "🌧️ Rain likely now";
  return `🌧️ Rain likely from ${hourLabel(firstWet.time)}`;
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
  else if (error.kind === "locationUnsupported") message = MESSAGES.locationUnsupported;
  else if (error.kind === "locationDenied")      message = MESSAGES.locationDenied;
  else if (error.kind === "locationFailed")      message = MESSAGES.locationFailed;

  showStatus(message, true);
}

// F10: summary line plus one small box per hour ("Now", "3 pm", ...).
function showHourlyRain(weather) {
  const hours = getRestOfTodayRain(weather);
  $("hourly-section").hidden = hours.length === 0; // nothing to show (e.g. data missing)
  if (hours.length === 0) return;

  $("rain-summary").textContent = pickRainSummary(hours);
  const list = $("hourly-rain");
  list.textContent = "";
  hours.forEach((h, i) => {
    const li = document.createElement("li");
    const likely = !isMissing(h.chance) && h.chance >= OUTFIT_THRESHOLDS.rainChanceAtLeast;
    li.classList.toggle("likely", likely);
    li.textContent = i === 0 ? "Now" : hourLabel(h.time);
    const chance = document.createElement("span");
    chance.className = "hourly-chance";
    chance.textContent = isMissing(h.chance) ? "–" : `${h.chance}%`;
    li.append(chance);
    list.append(li);
  });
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

// F12: a small flag picture for a two-letter country code, e.g. "fr".
// Pictures are used because Windows can't draw flag emoji.
function flagImage(countryCode) {
  if (!/^[a-z]{2}$/.test(countryCode || "")) return null;
  const img = document.createElement("img");
  img.className = "flag";
  img.src = `https://flagcdn.com/w20/${countryCode}.png`;
  img.srcset = `https://flagcdn.com/w40/${countryCode}.png 2x`;  // sharper on high-resolution screens
  img.alt = ""; // the country name is always written next to it
  img.width = 20;
  img.height = 15;
  return img;
}

// F12: "San Jose, California, 🇺🇸 United States" as page elements (text + flag picture).
function placeNodes(place) {
  if (!place.country) return [place.name]; // "📍 Your location" has no country
  const start = place.region ? `${place.name}, ${place.region}, ` : `${place.name}, `;
  const flag = flagImage(place.countryCode);
  return flag ? [start, flag, ` ${place.country}`] : [start + place.country];
}

// "City, Country" text to type into the search box for a place.
function placeSearchText(place) {
  return place.country ? `${place.name}, ${place.country}` : place.name;
}

// F11: the "closest match" note and the "Not the one you meant?" choices.
function showMatchInfo(place) {
  const note = $("match-note");
  note.textContent = "";
  note.hidden = !place.correctedFrom;
  if (place.correctedFrom) {
    note.append(`🔎 No exact match for "${place.correctedFrom}". Showing the closest: `, ...placeNodes(place));
  }

  const list = $("alternatives-list");
  list.textContent = "";
  const alternatives = place.alternatives || [];
  $("alternatives").hidden = alternatives.length === 0;
  for (const alternative of alternatives) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "alternative";
    button.append(...placeNodes(alternative));
    button.addEventListener("click", () => chooseAlternative(alternative));
    list.append(button);
  }
}

// Draw the whole result card from the last search. Called after a search,
// and again whenever the °C/°F switch changes.
function render() {
  if (!lastResult) return;
  const { place, weather } = lastResult;
  const now = weather.current;
  const conditions = getConditions(weather);
  const description = describeWeather(now.weather_code);

  $("place").textContent = "";
  $("place").append(...placeNodes(place));
  showMatchInfo(place);
  $("rain-advice").textContent = pickRainAdvice(conditions);
  showOutfit(pickOutfit(conditions));
  showHourlyRain(weather);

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
  saveSetting(STORAGE_KEYS.unit, unit); // F8: remember the choice
  render();
}

// ---------------------------------------------------------------------
// Remembering choices (F8)
// ---------------------------------------------------------------------

// localStorage keeps small bits of text in this browser between visits.
// Some browsers block it (e.g. strict privacy modes), so failures are ignored:
// the app still works, it just won't remember.
function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (problem) {
    console.warn("Couldn't save a setting:", problem);
  }
}

function loadSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch (problem) {
    console.warn("Couldn't read a setting:", problem);
    return null;
  }
}

// ---------------------------------------------------------------------
// Looking up the weather: shared by Search and "Use my location"
// ---------------------------------------------------------------------

// findPlace is a function that returns a place ({ name, country, latitude, longitude, ... }):
// findCity (typed text), findMyLocation (the device's position) or a clicked suggestion.
// Returns the place on success, or null if something went wrong.
async function lookUpWeather(findPlace, waitingMessage) {
  const buttons = [$("search-button"), $("location-button")];
  buttons.forEach((b) => { b.disabled = true; }); // one lookup at a time
  showStatus(waitingMessage, false);

  try {
    const place = await findPlace();
    showStatus(MESSAGES.loading, false);
    const weather = await getWeather(place.latitude, place.longitude);
    lastResult = { place, weather };
    render();
    return place;
  } catch (error) {
    showError(error);
    return null;
  } finally {
    buttons.forEach((b) => { b.disabled = false; });
  }
}

// Runs when you press Enter or click Search.
async function searchCity(cityName) {
  // Also catches text like ", India" where the city part is missing.
  if (splitCityAndCountry(cityName).city === "") {
    $("result").hidden = true;
    showStatus(MESSAGES.empty, true);
    return;
  }

  const found = await lookUpWeather(async () => {
    try {
      return await findCity(cityName);
    } catch (error) {
      error.city = cityName; // lets the "not found" message repeat what was typed
      throw error;
    }
  }, MESSAGES.loading);

  // F8: remember the city that was actually shown (e.g. "Paris, France", not "Pares"),
  // so next time it loads straight away.
  if (found) saveSetting(STORAGE_KEYS.lastCity, placeSearchText(found));
}

// F11: runs when you click one of the "Not the one you meant?" choices.
// We already know its coordinates, so no new city search is needed.
async function chooseAlternative(place) {
  $("city-input").value = placeSearchText(place);
  const found = await lookUpWeather(
    async () => ({ ...place, correctedFrom: null, alternatives: [] }), MESSAGES.loading);
  if (found) saveSetting(STORAGE_KEYS.lastCity, placeSearchText(found));
}

function handleSearch(event) {
  event.preventDefault(); // stop the form from reloading the page
  searchCity($("city-input").value.trim());
}

// F9: runs when you click "Use my location"
function handleLocation() {
  lookUpWeather(findMyLocation, MESSAGES.locating);
}

// F8: when the page opens, bring back the last unit and city.
function restoreLastVisit() {
  if (loadSetting(STORAGE_KEYS.unit) === "F") setUnit("F");
  const lastCity = loadSetting(STORAGE_KEYS.lastCity);
  if (lastCity) {
    $("city-input").value = lastCity;
    searchCity(lastCity);
  }
}

$("search-form").addEventListener("submit", handleSearch);
$("location-button").addEventListener("click", handleLocation);
$("unit-c").addEventListener("click", () => setUnit("C"));
$("unit-f").addEventListener("click", () => setUnit("F"));
restoreLastVisit();

// Weather Buddy — Version 1 (F1 to F4 in PRD.md)
// Plain JavaScript, no libraries. It works when index.html is opened by double-click.

// =====================================================================
// RAIN RULES: mirror the rain rows of OUTFIT_RULES.md.
// Change these numbers to tune the advice, and keep OUTFIT_RULES.md in step.
// =====================================================================
const RAIN_RULES = {
  rainChanceAtLeast: 40, // % chance today: at or above this, you need rain gear
  windyOverKmh: 30       // km/h: above this an umbrella is useless, so wear a raincoat
};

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
// FRIENDLY MESSAGES (F4): the only error text the user ever sees.
// =====================================================================
const MESSAGES = {
  empty:       "Please type a city name first.",
  notFound:    (city) => `Hmm, I couldn't find a city called "${city}". Check the spelling and try again.`,
  offline:     "I can't reach the internet. Please check your connection and try again.",
  serviceDown: "The weather service isn't answering right now. Please try again in a minute.",
  loading:     "Loading…"
};

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL  = "https://api.open-meteo.com/v1/forecast";

// Grab the parts of the page we update. "$" is just a short name for "find by id".
const $ = (id) => document.getElementById(id);

// A small error type that remembers WHICH friendly message to show.
class WeatherError extends Error {
  constructor(kind, details) {
    super(details || kind);
    this.kind = kind; // "notFound", "offline" or "serviceDown"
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

// F1: turn a city name into a place with coordinates.
async function findCity(cityName) {
  // encodeURIComponent makes names like "São Paulo" or "New York" safe to put in a URL.
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const data = await fetchJson(url);

  // Open-Meteo doesn't report "not found" as an error: the reply just has no "results" list.
  if (!data.results || data.results.length === 0) {
    throw new WeatherError("notFound", `No results for "${cityName}"`);
  }

  const place = data.results[0];
  return {
    label: place.country ? `${place.name}, ${place.country}` : place.name,
    latitude: place.latitude,
    longitude: place.longitude
  };
}

// F2: get the weather for a place. Asks for °C and km/h (Open-Meteo's defaults).
async function getWeather(latitude, longitude) {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
    "&timezone=auto&forecast_days=7" +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code" +
    "&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,uv_index_max";
  const data = await fetchJson(url);

  // If the parts we rely on are missing, treat it as the service misbehaving.
  if (!data.current || !data.daily) {
    throw new WeatherError("serviceDown", "Forecast reply is missing 'current' or 'daily'");
  }
  return data;
}

// ---------------------------------------------------------------------
// Decisions
// ---------------------------------------------------------------------

// F3: decide the rain advice, following the "Rain line" in OUTFIT_RULES.md.
// "Wind" is the current wind speed or gusts, whichever is higher.
function pickRainAdvice(rainChance, windSpeed, windGusts) {
  if (rainChance === null || rainChance === undefined) {
    return "🤷 No rain forecast available for today";
  }

  const wind = Math.max(windSpeed || 0, windGusts || 0);

  if (rainChance >= RAIN_RULES.rainChanceAtLeast) {
    if (wind > RAIN_RULES.windyOverKmh) {
      return "🧥 Wear a raincoat, it's too windy for an umbrella";
    }
    return "☂️ Take an umbrella";
  }
  return "😎 No rain gear needed today";
}

// Look up the words and emoji for a weather code, with a fallback for unknown codes.
function describeWeather(code) {
  return WEATHER_CODES[code] || { text: "Unknown conditions", emoji: "🌡️" };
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
  if (error.kind === "notFound")     message = MESSAGES.notFound(error.city);
  else if (error.kind === "offline") message = MESSAGES.offline;

  showStatus(message, true);
}

// Round for display only. Later, °F will be converted from the exact value first, then rounded.
function round(value) {
  return Math.round(value);
}

function showWeather(placeLabel, weather) {
  const now = weather.current;
  const todayRainChance = weather.daily.precipitation_probability_max[0]; // index 0 = today
  const description = describeWeather(now.weather_code);

  $("place").textContent = placeLabel;
  $("rain-advice").textContent = pickRainAdvice(todayRainChance, now.wind_speed_10m, now.wind_gusts_10m);
  $("condition-emoji").textContent = description.emoji;
  $("condition-text").textContent = description.text;
  $("temperature").textContent = `${round(now.temperature_2m)} °C`;
  $("feels-like").textContent = `${round(now.apparent_temperature)} °C`;
  $("humidity").textContent = `${round(now.relative_humidity_2m)} %`;
  $("wind").textContent = `${round(now.wind_speed_10m)} km/h (gusts ${round(now.wind_gusts_10m)})`;
  $("rain-chance").textContent =
    todayRainChance === null || todayRainChance === undefined ? "Not available" : `${todayRainChance} %`;

  hideStatus();
  $("result").hidden = false;
}

// ---------------------------------------------------------------------
// The search: runs when you press Enter or click Search
// ---------------------------------------------------------------------

async function handleSearch(event) {
  event.preventDefault(); // stop the form from reloading the page

  const cityName = $("city-input").value.trim();
  if (cityName === "") {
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
    showWeather(place.label, weather);
  } catch (error) {
    error.city = cityName; // lets the "not found" message repeat what was typed
    showError(error);
  } finally {
    button.disabled = false;
  }
}

$("search-form").addEventListener("submit", handleSearch);

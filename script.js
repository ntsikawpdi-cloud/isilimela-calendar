// ---------- NAMES, COLOURS AND MOON ----------
const monthNames = ["January","February","March","April","May","June",
  "July","August","September","October","November","December"];
const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const customMonths = ["EyoMqungu","EyoMdumba","EyoKwindla","UTshaz'iimpuzi",
  "EyeCanzibe","EyeSilimela","EyeKhala","EyeThupha",
  "EyoMsintsi","EyeDwarha","EyeNkanga","EyoMnga"];

const customDays = ["iCawa","uMvulo","uLwesibini","uLwesithathu","uLwesine","uLwesihlanu","uMgqibelo"];

const customMeanings = [
  "Month of the tall Tambuki grass (Miscanthus)",
  "Month of the swelling grain",
  "Month of the first fruits",
  "Month of the withering pumpkins",
  "Month of the Canopus star (harvest's end)",
  "Month of the Pleiades star cluster",
  "Month of the bitter aloes",
  "Month of the swelling tree buds",
  "Month of the red Coast Coral tree",
  "Month of the tall yellow daisies/lilypads",
  "Month of the small yellow ragwort daisies",
  "Month of the flowering Acacia thorn tree"
];

const monthStories = [
  "Tall tambuki grass is used for thatching the roofs of traditional homesteads (iiroNtavile).",
  "Crops such as umbona and sorghum are maturing and filling with grain, so the swelling grain is what this month is named for.",
  "Ulibo is the celebration of tasting the first ripe crops of the harvest.",
  "Pumpkins (amathanga and iimpuzi) lose their leaves under the first autumn frosts.",
  "uCanzibe shines brightly before dawn, marking the end of the harvest and the closing of the year.",
  "Isilimela appears in the dawn sky. It symbolizes renewal, ploughing (ukulima), and the start of the Southern Hemisphere New Year.",
  "The bitter aloe (ikhala), a sacred medicinal plant, blooms in the middle of winter.",
  "Early life stirs on bare branches before spring arrives.",
  "The vibrant red blooms of the umsintsi tree signal that the soil is ready for planting.",
  "The golden idwarha wildflowers carpet the hills after the first spring rains.",
  "The hardy inkanga daisies spread across the summer grazing pastures.",
  "The sweet thorn acacia (Acacia karroo) is covered in fluffy yellow pom-pom blossoms."
];

const monthColors = [
  "#4d7c0f", "#a16207", "#ea580c", "#b45309",
  "#4338ca", "#6d28d9", "#0f766e", "#65a30d",
  "#dc2626", "#ca8a04", "#d97706", "#15803d"
];

const monthSymbols = ["🌿","🌾","🍑","🎃","⭐","✨","🌵","🌱","🌺","🌼","🌻","🌳"];
const seasonSymbols = { summer: "☀️", autumn: "🍂", winter: "❄️", spring: "🌸" };

const moonNames = ["New moon","Waxing crescent","First quarter","Waxing gibbous",
  "Full moon","Waning gibbous","Last quarter","Waning crescent"];
const moonSymbols = ["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"];

function moonIndex(y, m, d) {
  const synodic = 29.530588853;
  const ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
  const day = Date.UTC(y, m, d, 12) / 86400000;
  let age = (day - ref) % synodic;
  if (age < 0) age += synodic;
  return Math.floor((age / synodic) * 8 + 0.5) % 8;
}
function moonIcon(y, m, d) { return moonSymbols[moonIndex(y, m, d)]; }
function moonName(y, m, d) { return moonNames[moonIndex(y, m, d)]; }

// ---------- STATE AND SETTINGS ----------
const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedKey = null;
let editingId = null;
let selectedEventId = null;
let currentPlace = null;

const settingsDefaults = {
  hour: "24", dateFormat: "long", tzMode: "auto", tz: "Africa/Johannesburg",
  clockMode: "auto", manualDate: "", manualTime: "", holidayCountry: "ZA"
};

function loadSettings() {
  try {
    return Object.assign({}, settingsDefaults, JSON.parse(localStorage.getItem("settings")) || {});
  } catch (error) {
    return Object.assign({}, settingsDefaults);
  }
}
function saveSettings() {
  try { localStorage.setItem("settings", JSON.stringify(settings)); } catch (error) {}
}
let settings = loadSettings();

function showSettingsOnScreen() {
  document.getElementById("set-hour").value = settings.hour;
  document.getElementById("set-date-format").value = settings.dateFormat;
  document.getElementById("set-tz-mode").value = settings.tzMode;
  document.getElementById("set-tz").value = settings.tz;
  document.getElementById("set-clock-mode").value = settings.clockMode;
  document.getElementById("set-manual-date").value = settings.manualDate;
  document.getElementById("set-manual-time").value = settings.manualTime;
  document.getElementById("set-holiday-country").value = settings.holidayCountry;
}

function readSettingsFromScreen() {
  settings.hour = document.getElementById("set-hour").value;
  settings.dateFormat = document.getElementById("set-date-format").value;
  settings.tzMode = document.getElementById("set-tz-mode").value;
  settings.tz = document.getElementById("set-tz").value;
  settings.clockMode = document.getElementById("set-clock-mode").value;
  settings.manualDate = document.getElementById("set-manual-date").value;
  settings.manualTime = document.getElementById("set-manual-time").value;
  settings.holidayCountry = document.getElementById("set-holiday-country").value;
  saveSettings();
}

// ---------- CLOCK AND DATE ----------
function updateClock() {
  const now = (settings.clockMode === "manual" && settings.manualDate && settings.manualTime)
    ? new Date(settings.manualDate + "T" + settings.manualTime)
    : new Date();

    const zone = settings.tzMode === "manual" ? settings.tz : undefined;
  document.getElementById("w-time").textContent =
    now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: settings.hour === "12", timeZone: zone });
  document.getElementById("w-date").textContent =
    settings.dateFormat === "short"
      ? now.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })
      : now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  document.getElementById("w-custom").textContent =
    customDays[now.getDay()] + ", " + now.getDate() + " " +
    customMonths[now.getMonth()] + " " + now.getFullYear();

  try {
    document.getElementById("w-moon").textContent =
      moonIcon(now.getFullYear(), now.getMonth(), now.getDate()) + " " +
      moonName(now.getFullYear(), now.getMonth(), now.getDate());
  } catch (error) {
    document.getElementById("w-moon").textContent = "";
  }
}
updateClock();
setInterval(updateClock, 1000);

// ---------- SEASON ----------
function updateSeason() {
  let m = viewMonth;
  if (currentPlace && currentPlace.latitude < 0) m = (m + 6) % 12;
  let season;
  if (m === 11 || m <= 1) season = "winter";
  else if (m <= 4) season = "spring";
  else if (m <= 7) season = "summer";
  else season = "autumn";
  document.getElementById("season-mark").textContent = seasonSymbols[season];
}

// ---------- WEATHER AND PLACES ----------
function showMessage(text) {
  document.getElementById("w-msg").textContent = text;
}

function weatherText(code) {
  if (code === 0) return "☀️ Clear";
  if (code <= 3) return "⛅ Partly cloudy";
  if (code === 45 || code === 48) return "🌫️ Fog";
  if (code >= 51 && code <= 57) return "🌦️ Drizzle";
  if (code >= 61 && code <= 67) return "🌧️ Rain";
  if (code >= 71 && code <= 77) return "❄️ Snow";
  if (code >= 80 && code <= 82) return "🌧️ Showers";
  if (code >= 95) return "⛈️ Thunderstorm";
  return "🌡️ Weather";
}

function getHome() {
  try { return JSON.parse(localStorage.getItem("homeLocation")); } catch (error) { return null; }
}
function saveHome(place) {
  try { localStorage.setItem("homeLocation", JSON.stringify(place)); return true; } catch (error) { return false; }
}

async function getWeatherLine(place) {
  try {
    const w = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
      "&longitude=" + place.longitude + "&current=temperature_2m,weather_code&timezone=auto"
    );
    const data = await w.json();
    return weatherText(data.current.weather_code) + " " +
      Math.round(data.current.temperature_2m) + "°C &middot; " + place.name;
  } catch (error) {
    return "Weather not available for " + place.name;
  }
}

async function showWeather(place) {
  currentPlace = place;
  updateSeason();
  const box = document.getElementById("w-weather");
  box.textContent = "Loading weather...";
  try {
    const w = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,weather_code" +
      "&daily=temperature_2m_max,temperature_2m_min&timezone=auto"
    );
    const data = await w.json();
    box.innerHTML =
      weatherText(data.current.weather_code) + " " +
      Math.round(data.current.temperature_2m) + "°C<br>" +
      "High " + Math.round(data.daily.temperature_2m_max[0]) + "° / Low " +
      Math.round(data.daily.temperature_2m_min[0]) + "° &middot; " + place.name;
  } catch (error) {
    box.textContent = "Weather not available (check your internet)";
  }
}

function useMyLocation() {
  if (!navigator.geolocation) { showMessage("This browser can't share your location."); return; }
  showMessage("Finding your location...");
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      showMessage("");
      showWeather({ name: "My location", latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    },
    function () { showMessage("Could not get your location. Allow location access, or search a city."); }
  );
}

async function searchCity() {
  const name = document.getElementById("city-input").value.trim();
  if (name === "") return;
  showMessage("Searching...");
  try {
    const g = await fetch("https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(name) + "&count=1");
    const data = await g.json();
    if (!data.results) { showMessage("City not found. Check the spelling."); return; }
    const p = data.results[0];
    showMessage("");
    showWeather({ name: p.name + (p.country ? ", " + p.country : ""), latitude: p.latitude, longitude: p.longitude });
  } catch (error) {
    showMessage("Search failed. Check your internet.");
  }
}

// Second city
let city2 = null;
try { city2 = JSON.parse(localStorage.getItem("city2")); } catch (error) {}
function saveCity2(place) {
  city2 = place;
  try {
    if (place) localStorage.setItem("city2", JSON.stringify(place));
    else localStorage.removeItem("city2");
  } catch (error) {}
}
async function showSecondWeather() {
  const box = document.getElementById("w-weather2");
  if (!city2) { box.innerHTML = ""; return; }
  box.innerHTML = await getWeatherLine(city2);
}
function addSecondCity(place) {
  saveCity2(place);
  showSecondWeather();
  showMessage("Second city added: " + place.name);
}

// "You are here" bar when away from home (more than 30 km)
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = function (x) { return x * Math.PI / 180; };
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
async function checkWhereAmI() {
  const home = getHome();
  if (!home || !navigator.geolocation) { showSecondWeather(); return; }
  navigator.geolocation.getCurrentPosition(
    async function (pos) {
      const here = { name: "You are here", latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      const far = distanceKm(home.latitude, home.longitude, here.latitude, here.longitude) > 30;
      if (far) document.getElementById("w-weather2").innerHTML = "📍 " + (await getWeatherLine(here));
      else showSecondWeather();
    },
    function () { showSecondWeather(); },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
  );
}

// Places buttons
document.getElementById("btn-local").onclick = useMyLocation;
document.getElementById("btn-search").onclick = searchCity;
document.getElementById("city-input").onkeydown = function (e) { if (e.key === "Enter") searchCity(); };
document.getElementById("btn-set-default-gps").onclick = function () {
  if (!navigator.geolocation) { showMessage("This browser can't share your location."); return; }
  showMessage("Finding your location...");
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      const place = { name: "My location", latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      saveHome(place);
      showWeather(place);
      showMessage("Your location is now your default.");
    },
    function () { showMessage("Could not get your location. Allow location access."); }
  );
};
document.getElementById("btn-home").onclick = function () {
  const home = getHome();
  if (home) { showMessage(""); showWeather(home); }
  else showMessage("No home saved yet. Show a place, then press Save as home.");
};
document.getElementById("btn-save-home").onclick = function () {
  if (!currentPlace) { showMessage("Show a location first, then save it."); return; }
  if (saveHome(currentPlace)) showMessage("Saved " + currentPlace.name + " as home 🏠");
  else showMessage("Could not save home on this browser.");
};
document.getElementById("btn-clear-home").onclick = function () {
  try { localStorage.removeItem("homeLocation"); } catch (error) {}
  showMessage("Saved home cleared.");
};
document.getElementById("btn-add-city2").onclick = async function () {
  const name = document.getElementById("city2-input").value.trim();
  if (name === "") { showMessage("Type a city name first."); return; }
  try {
    const g = await fetch("https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(name) + "&count=1");
    const data = await g.json();
    if (!data.results) { showMessage("City not found. Check the spelling."); return; }
    const p = data.results[0];
    addSecondCity({ name: p.name + (p.country ? ", " + p.country : ""), latitude: p.latitude, longitude: p.longitude });
  } catch (error) {
    showMessage("Search failed. Check your internet.");
  }
};
document.getElementById("btn-city2-gps").onclick = function () {
  if (!navigator.geolocation) { showMessage("This browser can't share your location."); return; }
  navigator.geolocation.getCurrentPosition(
    function (pos) { addSecondCity({ name: "Current location", latitude: pos.coords.latitude, longitude: pos.coords.longitude }); },
    function () { showMessage("Could not get your location. Allow location access."); }
  );
};
document.getElementById("btn-remove-city2").onclick = function () {
  saveCity2(null);
  showSecondWeather();
  showMessage("Second city removed.");
};

// ---------- SETTINGS BUTTONS ----------
function openSub(hide, show) {
  document.getElementById(hide).style.display = "none";
  document.getElementById(show).style.display = "block";
}
document.getElementById("btn-settings").onclick = function () {
  showSettingsOnScreen();
  document.getElementById("settings-popup").style.display = "block";
};
document.getElementById("btn-close-settings").onclick = function () {
  document.getElementById("settings-popup").style.display = "none";
};
document.getElementById("btn-save-time").onclick = function () {
  readSettingsFromScreen();
  updateClock();
  showMessage("Time and date settings saved.");
  loadHolidays();
  drawMonth();
};
document.getElementById("btn-reset-time").onclick = function () {
  settings = Object.assign({}, settingsDefaults);
  saveSettings();
  showSettingsOnScreen();
  updateClock();
  showMessage("Time and date reset to defaults.");
  loadHolidays();
  drawMonth();
};
document.getElementById("btn-save-places").onclick = function () {
  showMessage("Places saved.");
};
document.getElementById("btn-reset-places").onclick = function () {
  saveCity2(null);
  showSecondWeather();
  document.getElementById("city2-input").value = "";
  showMessage("Places reset: second city removed.");
};

// Info and quick-view balloons
document.getElementById("month-meaning").onclick = function () {
  const pop = document.getElementById("meaning-popup");
  pop.innerHTML = "";
  const inSouth = !currentPlace || currentPlace.latitude < 0;
  const h = document.createElement("h3");
  h.textContent = monthSymbols[viewMonth] + " " + customMonths[viewMonth];
  const sub = document.createElement("div");
  sub.className = "pop-sub";
  sub.textContent = customMeanings[viewMonth];
  const story = document.createElement("div");
  story.textContent = inSouth ? monthStories[viewMonth]
    : "Traditional isiXhosa month. Meanings describe the Southern Hemisphere seasons.";
  const close = document.createElement("button");
  close.textContent = "Close";
  close.onclick = function () { pop.style.display = "none"; };
  pop.appendChild(h); pop.appendChild(sub); pop.appendChild(story); pop.appendChild(close);
  pop.style.display = "block";
};
document.getElementById("btn-info").onclick = function () {
  document.getElementById("month-meaning").click();
};

// Weather starts and refreshes
const savedHome = getHome();
if (savedHome) showWeather(savedHome);
else useMyLocation();
showSecondWeather();
checkWhereAmI();
setInterval(function () { if (currentPlace) showWeather(currentPlace); }, 600000);
setInterval(checkWhereAmI, 600000);

// ---------- EVENTS ----------
function dateKey(y, m, d) {
  return y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}
function loadEvents() {
  try { return JSON.parse(localStorage.getItem("events")) || {}; } catch (error) { return {}; }
}
function saveEvents(all) {
  try { localStorage.setItem("events", JSON.stringify(all)); return true; } catch (error) { return false; }
}
let events = loadEvents();

function selectDay(y, m, d) {
  cancelEdit();
  selectedKey = dateKey(y, m, d);
  selectedEventId = null;
  const date = new Date(y, m, d);
  document.getElementById("event-heading").textContent =
    date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
    " (" + customDays[date.getDay()] + ", " + d + " " + customMonths[m] + ")";
  document.getElementById("event-date").value = selectedKey;
  document.getElementById("event-form").style.display = "block";
  showEvents();
  drawMonth();
}

function showEvents() {
  const list = document.getElementById("event-list");
  list.innerHTML = "";
  const items = (events[selectedKey] || []).slice().sort(function (a, b) {
    return (a.time || "99:99") < (b.time || "99:99") ? -1 : 1;
  });
  if (items.length === 0) {
    list.textContent = "No events on this day.";
    document.getElementById("shared-buttons").style.display = "none";
    return;
  }
  items.forEach(function (ev) {
    const box = document.createElement("div");
    box.className = "event-item" + (ev.id === selectedEventId ? " sel" : "");
    box.onclick = function () { selectEvent(ev); };
    const title = document.createElement("strong");
    title.textContent = (ev.time ? ev.time + "  " : "") + ev.title + (ev.remind !== "" ? " 🔔" : "");
    box.appendChild(title);
    if (ev.note) {
      const note = document.createElement("div");
      note.className = "ev-note";
      note.textContent = ev.note;
      box.appendChild(note);
    }
    list.appendChild(box);
  });
  document.getElementById("shared-buttons").style.display =
    (selectedEventId !== null && items.some(function (e) { return e.id === selectedEventId; })) ? "block" : "none";
}

function selectEvent(ev) {
  selectedEventId = ev.id;
  showEvents();
}

document.getElementById("btn-edit").onclick = function () {
  const ev = (events[selectedKey] || []).find(function (e) { return e.id === selectedEventId; });
  if (ev) startEdit(ev);
};
document.getElementById("btn-delete").onclick = function () {
  if (selectedEventId !== null) deleteEvent(selectedEventId);
  selectedEventId = null;
};

function startEdit(ev) {
  editingId = ev.id;
  document.getElementById("event-ti

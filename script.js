const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const unitToggle = document.getElementById("unitToggle");

let useFahrenheit = false;

unitToggle.addEventListener("change", () => {
  useFahrenheit = unitToggle.checked;
  if (lastWeather) {
    displayWeather(lastWeather);
  }
});

let lastWeather = null; // store last fetched weather

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    weatherResult.innerHTML = `<p class="msg">Please enter a city name.</p>`;
    return;
  }
  getCoordinates(city);
});

async function getCoordinates(city) {
  weatherResult.innerHTML = `<p class="msg">Loading...</p>`;
  try {
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.length) {
      weatherResult.innerHTML = `<p class="msg">City not found. Try another.</p>`;
      return;
    }

    const { lat, lon, display_name } = geoData[0];
    getWeather(lat, lon, display_name);
  } catch (error) {
    weatherResult.innerHTML = `<p class="msg">Error fetching location data.</p>`;
  }
}

async function getWeather(lat, lon, displayName) {
  try {
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
    );
    const data = await weatherRes.json();
    const weather = {
      temperature: data.current_weather.temperature,
      windspeed: data.current_weather.windspeed,
      code: data.current_weather.weathercode,
      city: displayName.split(",")[0]
    };
    lastWeather = weather;
    displayWeather(weather);
  } catch (error) {
    weatherResult.innerHTML = `<p class="msg">Error fetching weather data.</p>`;
  }
}

function displayWeather(weather) {
  let temp = weather.temperature;
  if (useFahrenheit) {
    temp = (temp * 9/5 + 32).toFixed(1);
  }

  const condition = getWeatherDescription(weather.code);
  const icon = getWeatherIcon(weather.code);
  setBackground(weather.code);

  weatherResult.innerHTML = `
    <div class="weather-card">
      <div class="weather-icon">${icon}</div>
      <h2>${weather.city}</h2>
      <p><strong>${condition}</strong></p>
      <p>🌡️ Temperature: ${temp} ${useFahrenheit ? "°F" : "°C"}</p>
      <p>💨 Wind Speed: ${weather.windspeed} km/h</p>
    </div>
  `;
}

function getWeatherDescription(code) {
  const descriptions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    61: "Rain",
    71: "Snow",
    80: "Rain Showers",
    95: "Thunderstorm",
  };
  return descriptions[code] || "Unknown";
}

function getWeatherIcon(code) {
  const icons = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    48: "🌫️",
    51: "🌦️",
    61: "🌧️",
    71: "❄️",
    80: "🌧️",
    95: "⛈️",
  };
  return icons[code] || "🌈";
}

function setBackground(code) {
  let bg;
  if ([0,1].includes(code)) {
    bg = "linear-gradient(135deg, #fceabb, #f8b500)"; // sunny
  } else if ([2,3,45,48].includes(code)) {
    bg = "linear-gradient(135deg, #c1c1c1, #a6a6a6)"; // cloudy/fog
  } else if ([51,61,80].includes(code)) {
    bg = "linear-gradient(135deg, #89f7fe, #66a6ff)"; // rain
  } else if ([71].includes(code)) {
    bg = "linear-gradient(135deg, #e0f7fa, #b2ebf2)"; // snow
  } else if ([95].includes(code)) {
    bg = "linear-gradient(135deg, #d8bfd8, #dda0dd)"; // thunderstorm
  } else {
    bg = "linear-gradient(135deg, #e6e6fa, #d8bfd8)";
  }
  document.body.style.background = bg;
}

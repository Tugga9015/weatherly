const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// Search for cities, towns and villages
export async function searchLocations(query) {
  if (!query.trim()) return [];

  const response = await fetch(
    `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=10&language=en&format=json`,
  );

  if (!response.ok) {
    throw new Error("Unable to search for this location.");
  }

  const data = await response.json();
  return data.results || [];
}

// Get live weather and a 7-day forecast
export async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability,weather_code",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
    timezone: "auto",
    forecast_days: "7",
  });

  const response = await fetch(`${FORECAST_URL}?${params}`);

  if (!response.ok) {
    throw new Error("Unable to retrieve weather data.");
  }

  return response.json();
}

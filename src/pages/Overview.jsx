import { useEffect, useMemo, useState } from "react";
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  Snowflake,
  Wind,
  Droplets,
  Thermometer,
  MapPin,
  Search,
  Bookmark,
  ArrowRight,
  LoaderCircle,
  Check,
  X,
} from "lucide-react";

import { useWeather } from "../context/WeatherContext";
import { searchLocations } from "../services/weatherservice";

const SAVED_LOCATIONS_KEY = "weatherly-saved-locations";

function getWeatherInfo(code) {
  if (code === 0) return { label: "Clear sky", Icon: Sun };
  if (code === 1) return { label: "Mainly clear", Icon: Sun };
  if (code === 2) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if ([45, 48].includes(code)) return { label: "Foggy", Icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code))
    return { label: "Drizzle", Icon: CloudDrizzle };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return { label: "Rainy", Icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return { label: "Snowfall", Icon: Snowflake };
  if ([95, 96, 99].includes(code))
    return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Weather unavailable", Icon: Cloud };
}

function formatHour(value) {
  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    hour12: true,
  });
}

function formatDay(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString([], {
    weekday: "short",
  });
}

export default function Overview() {
  const {
    location,
    weather,
    loading,
    error,
    updateLocation,
    formatTemperature,
  } = useWeather();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(false);

  const current = weather?.current;
  const hourly = weather?.hourly;
  const daily = weather?.daily;

  const currentInfo = getWeatherInfo(current?.weather_code);
  const CurrentIcon = currentInfo.Icon;

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) return;

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError("");

        const results = await searchLocations(trimmedQuery);

        if (cancelled) return;

        setSuggestions(results);
        setSearchError(
          results.length === 0 ? "No matching locations found." : "",
        );
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setSearchError("Location search failed. Please try again.");
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const hourlyItems = useMemo(() => {
    if (!hourly?.time || !current?.time) return [];

    const currentTime = new Date(current.time).getTime();

    const foundIndex = hourly.time.findIndex(
      (time) => new Date(time).getTime() >= currentTime,
    );

    const startIndex = foundIndex === -1 ? 0 : foundIndex;

    return hourly.time.slice(startIndex, startIndex + 6).map((time, index) => {
      const actualIndex = startIndex + index;

      return {
        time,
        temperature: hourly.temperature_2m?.[actualIndex],
        code: hourly.weather_code?.[actualIndex],
        probability: hourly.precipitation_probability?.[actualIndex],
      };
    });
  }, [hourly, current]);

  async function chooseLocation(place) {
    const selectedPlace = {
      name: place.name,
      admin1: place.admin1,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
    };

    setSuggestions([]);
    setQuery("");
    setSearchError("");
    setSearching(false);
    setNotice("");
    setSaved(false);

    try {
      await updateLocation(selectedPlace);
    } catch {
      // WeatherContext displays the location loading error.
    }
  }

  function saveCurrentLocation() {
    if (!location) return;

    try {
      const stored = JSON.parse(
        localStorage.getItem(SAVED_LOCATIONS_KEY) || "[]",
      );

      const existing = Array.isArray(stored) ? stored : [];

      const alreadySaved = existing.some(
        (place) =>
          place.latitude === location.latitude &&
          place.longitude === location.longitude,
      );

      if (alreadySaved) {
        setNotice("This location is already in your saved list.");
        setSaved(true);
        return;
      }

      localStorage.setItem(
        SAVED_LOCATIONS_KEY,
        JSON.stringify([...existing, location]),
      );

      setNotice("Location saved successfully.");
      setSaved(true);
    } catch {
      setNotice("Unable to save this location on your device.");
      setSaved(false);
    }
  }

  function clearSearch() {
    setQuery("");
    setSuggestions([]);
    setSearchError("");
    setSearching(false);
  }

  function handleSearchChange(event) {
    const value = event.target.value;

    setQuery(value);
    setNotice("");
    setSaved(false);

    if (value.trim().length < 2) {
      setSuggestions([]);
      setSearchError("");
      setSearching(false);
    }
  }

  const placeName = location
    ? [location.name, location.admin1, location.country]
        .filter(Boolean)
        .join(", ")
    : "Finding your location...";

  return (
    <section className="overview-page">
      <div className="overview-heading">
        <div className="heading-copy">
          <span className="eyebrow">
            <span className="eyebrow-line" />
            YOUR WEATHER, YOUR WORLD
          </span>

          <h1>
            Weather at a <span>glance.</span>
          </h1>

          <p>A clearer view of the atmosphere, wherever life takes you.</p>
        </div>

        <button
          className={`save-location-button ${saved ? "is-saved" : ""}`}
          onClick={saveCurrentLocation}
          disabled={!location}
          type="button"
        >
          {saved ? <Check size={17} /> : <Bookmark size={17} />}
          {saved ? "Location saved" : "Save location"}
        </button>
      </div>

      <div className="search-area">
        <form
          className="weather-search"
          onSubmit={(event) => {
            event.preventDefault();

            if (suggestions.length > 0) {
              chooseLocation(suggestions[0]);
            }
          }}
        >
          <span className="search-icon-wrap">
            <Search className="search-icon" size={19} />
          </span>

          <input
            value={query}
            onChange={handleSearchChange}
            placeholder="Search any city, town or village..."
            aria-label="Search for a location"
            aria-autocomplete="list"
            aria-expanded={suggestions.length > 0}
            autoComplete="off"
          />

          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={clearSearch}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}

          <button
            type="submit"
            className="search-submit"
            disabled={searching || !query.trim() || suggestions.length === 0}
            aria-label="Select first matching location"
          >
            {searching ? (
              <LoaderCircle className="spin" size={19} />
            ) : (
              <ArrowRight size={19} />
            )}
          </button>
        </form>

        <div className="search-caption">
          <MapPin size={13} />
          <span>Discover weather anywhere in the world</span>
        </div>

        {searching && (
          <div className="search-feedback">
            <LoaderCircle className="spin" size={15} />
            Finding matching locations...
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="location-suggestions">
            <div className="suggestions-heading">
              <span>SEARCH RESULTS</span>
              <span>{suggestions.length} locations</span>
            </div>

            {suggestions.map((place) => (
              <button
                key={`${place.id}-${place.latitude}-${place.longitude}`}
                onClick={() => chooseLocation(place)}
                className="location-suggestion"
                type="button"
              >
                <span className="suggestion-icon">
                  <MapPin size={18} />
                </span>

                <span className="suggestion-text">
                  <strong>{place.name}</strong>
                  <small>
                    {[place.admin1, place.country].filter(Boolean).join(", ")}
                  </small>
                </span>

                <ArrowRight className="suggestion-arrow" size={17} />
              </button>
            ))}
          </div>
        )}

        {searchError && <p className="search-message">{searchError}</p>}
      </div>

      {(notice || error) && <p className="status-message">{notice || error}</p>}

      {loading && (
        <div className="weather-loading">
          <LoaderCircle className="spin" size={30} />
          <p>Gathering your weather data...</p>
        </div>
      )}

      {!loading && current && (
        <>
          <div className="weather-hero">
            <div className="hero-topline">
              <div className="hero-location">
                <span className="hero-location-icon">
                  <MapPin size={16} />
                </span>
                <span>{placeName}</span>
              </div>

              <span className="live-indicator">
                <span />
                Live weather
              </span>
            </div>

            <div className="hero-weather">
              <div className="hero-icon-wrap">
                <CurrentIcon size={82} strokeWidth={1.35} />
              </div>

              <div className="hero-main-reading">
                <div className="hero-temperature">
                  {formatTemperature(current.temperature_2m)}
                </div>

                <h2>{currentInfo.label}</h2>

                <p className="feels-like">
                  Feels like {formatTemperature(current.apparent_temperature)}
                </p>
              </div>
            </div>

            <div className="hero-details">
              <div className="detail-item">
                <span className="detail-icon">
                  <Droplets />
                </span>
                <span className="detail-copy">
                  <small>Humidity</small>
                  <strong>{current.relative_humidity_2m}%</strong>
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-icon">
                  <Wind />
                </span>
                <span className="detail-copy">
                  <small>Wind speed</small>
                  <strong>{current.wind_speed_10m} km/h</strong>
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-icon">
                  <Thermometer />
                </span>
                <span className="detail-copy">
                  <small>Precipitation</small>
                  <strong>{current.precipitation} mm</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="forecast-grid">
            <article className="glass-panel hourly-panel">
              <div className="panel-heading">
                <div>
                  <span className="panel-label">THE NEXT HOURS</span>
                  <h3>Hourly forecast</h3>
                </div>

                <span className="panel-heading-icon">
                  <ArrowRight size={18} />
                </span>
              </div>

              <div className="hourly-list">
                {hourlyItems.map((item) => {
                  const info = getWeatherInfo(item.code);
                  const Icon = info.Icon;

                  return (
                    <div className="hourly-item" key={item.time}>
                      <span>{formatHour(item.time)}</span>
                      <Icon size={27} strokeWidth={1.6} />
                      <strong>{formatTemperature(item.temperature)}</strong>

                      {item.probability != null && (
                        <small>{item.probability}% rain</small>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="glass-panel weekly-panel">
              <div className="panel-heading">
                <div>
                  <span className="panel-label">PLAN AHEAD</span>
                  <h3>7-day forecast</h3>
                </div>
              </div>

              <div className="weekly-list">
                {daily?.time?.map((day, index) => {
                  const info = getWeatherInfo(daily.weather_code[index]);
                  const Icon = info.Icon;

                  return (
                    <div className="weekly-item" key={day}>
                      <span>{index === 0 ? "Today" : formatDay(day)}</span>

                      <Icon size={25} strokeWidth={1.6} />

                      <strong>
                        {formatTemperature(daily.temperature_2m_max[index])}
                      </strong>

                      <small>
                        {formatTemperature(daily.temperature_2m_min[index])}
                      </small>
                    </div>
                  );
                })}
              </div>
            </article>
          </div>
        </>
      )}

      {!loading && !current && !error && (
        <div className="weather-loading">
          <p>Waiting for weather data...</p>
        </div>
      )}
    </section>
  );
}

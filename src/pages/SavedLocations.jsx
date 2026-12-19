import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Trash2,
  CloudSun,
  Cloud,
  CloudRain,
  Sun,
  CloudLightning,
  Snowflake,
  CloudFog,
  Wind,
  Droplets,
  LoaderCircle,
  ArrowUpRight,
  MapPinned,
} from "lucide-react";

import { searchLocations, getWeather } from "../services/weatherservice";
import { useWeather } from "../context/WeatherContext";

const STORAGE_KEY = "weatherly-saved-locations";

function getWeatherInfo(code) {
  if (code === 0) return { label: "Clear sky", Icon: Sun };
  if ([1, 2].includes(code)) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if ([45, 48].includes(code)) return { label: "Foggy", Icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code))
    return { label: "Drizzle", Icon: CloudRain };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return { label: "Rainy", Icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return { label: "Snowy", Icon: Snowflake };
  if ([95, 96, 99].includes(code))
    return { label: "Thunderstorm", Icon: CloudLightning };

  return { label: "Weather unavailable", Icon: CloudSun };
}

function getPlaceLabel(place) {
  return [place.name, place.admin1, place.country]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");
}

function readSavedLocations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function SavedLocations() {
  const { updateLocation, location: currentLocation } = useWeather();

  const [savedLocations, setSavedLocations] = useState(readSavedLocations);
  const [locationWeather, setLocationWeather] = useState({});
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [resultsQuery, setResultsQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const trimmedQuery = query.trim();

  // Save locations to local storage.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLocations));
  }, [savedLocations]);

  // Fetch weather for saved locations.
  useEffect(() => {
    let cancelled = false;

    const timeout = setTimeout(async () => {
      if (savedLocations.length === 0) {
        setLoadingWeather(false);
        return;
      }

      setLoadingWeather(true);

      const entries = await Promise.all(
        savedLocations.map(async (place) => {
          try {
            const data = await getWeather(place.latitude, place.longitude);

            return [place.id, data];
          } catch {
            return [place.id, null];
          }
        }),
      );

      if (!cancelled) {
        setLocationWeather((previous) => ({
          ...previous,
          ...Object.fromEntries(entries),
        }));
        setLoadingWeather(false);
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [savedLocations]);

  // Search for locations with a debounce.
  useEffect(() => {
    if (trimmedQuery.length < 2) return;

    let cancelled = false;

    const timeout = setTimeout(async () => {
      setSearching(true);
      setError("");

      try {
        const places = await searchLocations(trimmedQuery);

        if (!cancelled) {
          setResults(places);
          setResultsQuery(trimmedQuery);
        }
      } catch {
        if (!cancelled) {
          setResults([]);
          setResultsQuery(trimmedQuery);
          setError("We couldn't search for locations. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [trimmedQuery]);

  // Only show results belonging to the current search.
  const visibleResults =
    trimmedQuery.length >= 2 && resultsQuery === trimmedQuery ? results : [];

  const isSearching = trimmedQuery.length >= 2 && searching;

  function isSaved(place) {
    return savedLocations.some(
      (saved) =>
        saved.latitude === place.latitude &&
        saved.longitude === place.longitude,
    );
  }

  function addLocation(place) {
    if (isSaved(place)) return;

    const newLocation = {
      id: `${place.latitude}-${place.longitude}`,
      name: place.name,
      admin1: place.admin1 || "",
      country: place.country || "",
      latitude: place.latitude,
      longitude: place.longitude,
    };

    setSavedLocations((previous) => [...previous, newLocation]);
    setQuery("");
    setResults([]);
    setResultsQuery("");
    setError("");
  }

  function removeLocation(id) {
    setSavedLocations((previous) =>
      previous.filter((place) => place.id !== id),
    );

    setLocationWeather((previous) => {
      const updated = { ...previous };
      delete updated[id];
      return updated;
    });
  }

  async function selectLocation(place) {
    setUpdatingId(place.id);
    setError("");

    try {
      await updateLocation({
        name: place.name,
        admin1: place.admin1,
        country: place.country,
        latitude: place.latitude,
        longitude: place.longitude,
      });
    } catch {
      setError("Unable to switch to this location. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="saved-page">
      <div className="saved-heading">
        <div>
          <span className="saved-eyebrow">
            <Bookmark size={15} />
            YOUR PERSONAL WEATHER LIST
          </span>

          <h1>Saved Locations</h1>

          <p>
            Keep the places that matter to you close. Explore their weather and
            switch between them whenever you like.
          </p>
        </div>

        <div className="saved-heading-icon">
          <MapPinned size={27} />
        </div>
      </div>

      <div className="saved-search-panel">
        <div className="saved-search-title">
          <div>
            <h2>Discover a place</h2>
            <p>Search for a city, town or village.</p>
          </div>
          <Search size={21} />
        </div>

        <div className="saved-search-input-wrap">
          <Search size={19} />

          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search locations..."
            aria-label="Search locations"
          />

          {isSearching && (
            <LoaderCircle className="saved-search-loader" size={19} />
          )}
        </div>

        {error && <p className="saved-error">{error}</p>}

        {visibleResults.length > 0 && (
          <div className="saved-search-results">
            {visibleResults.map((place) => {
              const saved = isSaved(place);

              return (
                <div
                  className="saved-search-result"
                  key={`${place.id}-${place.latitude}-${place.longitude}`}
                >
                  <div className="saved-result-icon">
                    <MapPin size={18} />
                  </div>

                  <div className="saved-result-info">
                    <strong>{place.name}</strong>
                    <span>{getPlaceLabel(place)}</span>
                  </div>

                  <button
                    type="button"
                    className={`saved-add-button ${saved ? "is-saved" : ""}`}
                    onClick={() => addLocation(place)}
                    disabled={saved}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck size={16} />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark size={16} />
                        Save
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {!isSearching &&
          trimmedQuery.length >= 2 &&
          resultsQuery === trimmedQuery &&
          visibleResults.length === 0 &&
          !error && (
            <p className="saved-no-results">
              No matching locations found. Try another spelling.
            </p>
          )}
      </div>

      <div className="saved-section-heading">
        <div>
          <span className="saved-eyebrow">YOUR COLLECTION</span>
          <h2>Favourite places</h2>
        </div>

        <span className="saved-count">
          {savedLocations.length}{" "}
          {savedLocations.length === 1 ? "place" : "places"}
        </span>
      </div>

      {savedLocations.length === 0 ? (
        <div className="saved-empty-state">
          <div className="saved-empty-icon">
            <Bookmark size={29} />
          </div>

          <h3>Your collection starts here</h3>

          <p>
            Search for a place above and save it. Your favourite locations will
            appear here.
          </p>
        </div>
      ) : (
        <div className="saved-location-grid">
          {savedLocations.map((place) => {
            const weather = locationWeather[place.id];
            const current = weather?.current;
            const weatherInfo = current
              ? getWeatherInfo(current.weather_code)
              : null;

            const WeatherIcon = weatherInfo?.Icon || CloudSun;

            const isCurrent =
              currentLocation?.latitude === place.latitude &&
              currentLocation?.longitude === place.longitude;

            return (
              <article className="saved-location-card" key={place.id}>
                <div className="saved-card-top">
                  <div className="saved-card-place">
                    <div className="saved-card-pin">
                      <MapPin size={17} />
                    </div>

                    <div>
                      <h3>{place.name}</h3>
                      <p>
                        {[place.admin1, place.country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="saved-remove-button"
                    onClick={() => removeLocation(place.id)}
                    aria-label={`Remove ${place.name}`}
                    title="Remove location"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="saved-card-weather">
                  <div className="saved-weather-icon">
                    <WeatherIcon size={34} strokeWidth={1.7} />
                  </div>

                  <div className="saved-weather-reading">
                    {current ? (
                      <>
                        <strong>{Math.round(current.temperature_2m)}°</strong>
                        <span>{weatherInfo.label}</span>
                      </>
                    ) : (
                      <span className="saved-weather-loading">
                        {loadingWeather
                          ? "Loading weather..."
                          : "Weather unavailable"}
                      </span>
                    )}
                  </div>
                </div>

                {current && (
                  <div className="saved-card-details">
                    <span>
                      <Wind size={15} />
                      {Math.round(current.wind_speed_10m)} km/h
                    </span>

                    <span>
                      <Droplets size={15} />
                      {current.relative_humidity_2m}%
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  className={`saved-view-button ${
                    isCurrent ? "is-current" : ""
                  }`}
                  onClick={() => selectLocation(place)}
                  disabled={updatingId === place.id || isCurrent}
                >
                  {updatingId === place.id ? (
                    <>
                      <LoaderCircle size={16} className="saved-spin" />
                      Switching...
                    </>
                  ) : isCurrent ? (
                    <>
                      <BookmarkCheck size={16} />
                      Current location
                    </>
                  ) : (
                    <>
                      View this location
                      <ArrowUpRight size={17} />
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

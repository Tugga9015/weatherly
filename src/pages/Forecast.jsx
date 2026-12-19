import { useState } from "react";
import {
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  Snowflake,
  Droplets,
  Sunrise,
  Sunset,
  Sun,
  MapPin,
  Clock3,
  CalendarDays,
  Wind,
  ArrowDown,
  ArrowUp,
} from "lucide-react";

import { useWeather } from "../context/WeatherContext";

function getWeatherInfo(code) {
  if (code === 0) return { label: "Clear sky", Icon: Sun };
  if (code === 1) return { label: "Mainly clear", Icon: Sun };
  if (code === 2) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if ([45, 48].includes(code)) return { label: "Foggy", Icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code))
    return { label: "Drizzle", Icon: CloudDrizzle };
  if ([61, 63, 65, 66, 67].includes(code))
    return { label: "Rain", Icon: CloudRain };
  if ([71, 73, 75, 77].includes(code))
    return { label: "Snow", Icon: Snowflake };
  if ([80, 81, 82].includes(code))
    return { label: "Rain showers", Icon: CloudRain };
  if ([85, 86].includes(code))
    return { label: "Snow showers", Icon: Snowflake };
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
    weekday: "long",
  });
}

function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

function formatSunTime(value) {
  if (!value) return "Unavailable";

  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function ForecastState({ loading, error }) {
  return (
    <section className="forecast-page">
      <div className="forecast-state glass-surface">
        {loading ? (
          <>
            <div className="forecast-loader" />
            <h2>Preparing your forecast</h2>
            <p>Gathering the latest weather information...</p>
          </>
        ) : (
          <>
            <Cloud size={38} strokeWidth={1.5} />
            <h2>Forecast unavailable</h2>
            <p>{error || "Search for a location to view its forecast."}</p>
          </>
        )}
      </div>
    </section>
  );
}

export default function Forecast() {
  const { weather, location, loading, error, formatTemperature } = useWeather();

  const [showAllHours, setShowAllHours] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  const hourly = weather?.hourly;
  const daily = weather?.daily;
  const currentTime = weather?.current?.time;

  if (loading || !weather || !hourly?.time?.length || !daily?.time?.length) {
    return <ForecastState loading={loading} error={error} />;
  }

  const currentHourIndex = currentTime
    ? hourly.time.findIndex((time) => time >= currentTime)
    : 0;

  const startIndex = currentHourIndex >= 0 ? currentHourIndex : 0;

  const next24Hours = hourly.time
    .slice(startIndex, startIndex + 24)
    .map((time, index) => {
      const actualIndex = startIndex + index;

      return {
        time,
        temperature: hourly.temperature_2m?.[actualIndex],
        precipitation: hourly.precipitation_probability?.[actualIndex] ?? null,
        code: hourly.weather_code?.[actualIndex],
      };
    });

  const displayedHours = showAllHours ? next24Hours : next24Hours.slice(0, 8);

  const sevenDays = daily.time.map((time, index) => ({
    time,
    code: daily.weather_code?.[index],
    max: daily.temperature_2m_max?.[index],
    min: daily.temperature_2m_min?.[index],
    sunrise: daily.sunrise?.[index],
    sunset: daily.sunset?.[index],
    uv: daily.uv_index_max?.[index],
  }));

  // Convert the range values too, so the visual temperature bars
  // remain consistent with the selected temperature unit.
  const validTemperatures = sevenDays.flatMap((day) =>
    [day.min, day.max]
      .filter(Number.isFinite)
      .map((temperature) => {
        const formatted = formatTemperature(temperature);
        return Number.parseFloat(formatted);
      })
      .filter(Number.isFinite),
  );

  const lowestTemperature = validTemperatures.length
    ? Math.min(...validTemperatures)
    : 0;

  const highestTemperature = validTemperatures.length
    ? Math.max(...validTemperatures)
    : 1;

  const temperatureRange = Math.max(highestTemperature - lowestTemperature, 1);

  const placeName = location
    ? [location.name, location.admin1, location.country]
        .filter(Boolean)
        .join(", ")
    : "Your location";

  function handleDateChange(event) {
    const date = event.target.value;

    setSelectedDate(date);

    const target = document.getElementById(`forecast-day-${date}`);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    setShowCalendar(false);
  }

  return (
    <section className="forecast-page">
      <header className="forecast-heading">
        <div className="forecast-heading-copy">
          <span className="forecast-eyebrow">
            <span />
            WEATHER OUTLOOK
          </span>

          <h1>Forecast</h1>

          <p>
            See how the weather is expected to change throughout the day and
            across the week.
          </p>

          <div className="forecast-location">
            <MapPin size={15} />
            <span>{placeName}</span>
          </div>
        </div>

        <div className="forecast-calendar-wrapper">
          <button
            type="button"
            className="forecast-heading-icon"
            aria-label="Open forecast calendar"
            aria-expanded={showCalendar}
            onClick={() => setShowCalendar((previous) => !previous)}
          >
            <CalendarDays size={27} strokeWidth={1.5} />
          </button>

          {showCalendar && (
            <div className="forecast-calendar-popover glass-surface">
              <label htmlFor="forecast-date">Choose a forecast date</label>

              <input
                id="forecast-date"
                type="date"
                min={daily.time[0]}
                max={daily.time[daily.time.length - 1]}
                value={selectedDate}
                onChange={handleDateChange}
              />

              <span>Select a date to jump to its forecast.</span>
            </div>
          )}
        </div>
      </header>

      <section className="forecast-section">
        <div className="forecast-section-heading">
          <div className="forecast-section-title">
            <span className="forecast-section-icon">
              <Clock3 size={17} />
            </span>

            <div>
              <span className="forecast-section-kicker">
                SHORT-TERM OUTLOOK
              </span>
              <h2>Next 24 hours</h2>
            </div>
          </div>

          <span className="forecast-section-caption">Hourly conditions</span>
        </div>

        <div className="hourly-forecast-track">
          {displayedHours.map((item, index) => {
            const { Icon, label } = getWeatherInfo(item.code);

            return (
              <article
                className={`hourly-forecast-card ${
                  index === 0 ? "is-current-hour" : ""
                }`}
                key={item.time}
              >
                <span className="hourly-forecast-time">
                  {index === 0 ? "Now" : formatHour(item.time)}
                </span>

                <div className="hourly-forecast-icon">
                  <Icon size={27} strokeWidth={1.65} />
                </div>

                <strong className="hourly-forecast-temperature">
                  {Number.isFinite(item.temperature)
                    ? formatTemperature(item.temperature)
                    : "—"}
                </strong>

                <span className="hourly-forecast-condition">{label}</span>

                <span className="hourly-forecast-rain">
                  <Droplets size={13} />
                  {item.precipitation != null ? `${item.precipitation}%` : "—"}
                </span>
              </article>
            );
          })}
        </div>

        {next24Hours.length > 8 && (
          <div className="forecast-show-more">
            <button
              type="button"
              onClick={() => setShowAllHours((previous) => !previous)}
            >
              {showAllHours ? "Show less" : "Show more"}
              <span>{showAllHours ? "−" : "+"}</span>
            </button>
          </div>
        )}
      </section>

      <section className="forecast-section weekly-forecast-section">
        <div className="forecast-section-heading">
          <div className="forecast-section-title">
            <span className="forecast-section-icon">
              <CalendarDays size={17} />
            </span>

            <div>
              <span className="forecast-section-kicker">EXTENDED OUTLOOK</span>
              <h2>7-day forecast</h2>
            </div>
          </div>

          <span className="forecast-section-caption">
            Daily weather conditions
          </span>
        </div>

        <div className="weekly-forecast-panel glass-surface">
          <div className="weekly-forecast-header">
            <span>DAY</span>
            <span>CONDITIONS</span>
            <span>TEMPERATURE</span>
            <span>SUNRISE / SUNSET</span>
            <span>UV INDEX</span>
          </div>

          <div className="weekly-forecast-list">
            {sevenDays.map((day, index) => {
              const { Icon, label } = getWeatherInfo(day.code);

              const hasTemperatures =
                Number.isFinite(day.min) && Number.isFinite(day.max);

              const convertedMin = hasTemperatures
                ? Number.parseFloat(formatTemperature(day.min))
                : null;

              const convertedMax = hasTemperatures
                ? Number.parseFloat(formatTemperature(day.max))
                : null;

              const left = hasTemperatures
                ? ((convertedMin - lowestTemperature) / temperatureRange) * 100
                : 0;

              const width = hasTemperatures
                ? ((convertedMax - convertedMin) / temperatureRange) * 100
                : 0;

              return (
                <article
                  className="weekly-forecast-row"
                  key={day.time}
                  id={`forecast-day-${day.time}`}
                >
                  <div className="weekly-day">
                    <strong>
                      {index === 0 ? "Today" : formatDay(day.time)}
                    </strong>
                    <span>{formatDate(day.time)}</span>
                  </div>

                  <div className="weekly-condition">
                    <span className="weekly-condition-icon">
                      <Icon size={24} strokeWidth={1.6} />
                    </span>
                    <span>{label}</span>
                  </div>

                  <div className="weekly-temperature">
                    <span className="weekly-min">
                      <ArrowDown size={13} />
                      {hasTemperatures ? formatTemperature(day.min) : "—"}
                    </span>

                    <div className="weekly-temperature-track">
                      {hasTemperatures && (
                        <span
                          style={{
                            left: `${Math.max(0, Math.min(100, left))}%`,
                            width: `${Math.max(0, Math.min(100, width))}%`,
                          }}
                        />
                      )}
                    </div>

                    <strong className="weekly-max">
                      <ArrowUp size={13} />
                      {hasTemperatures ? formatTemperature(day.max) : "—"}
                    </strong>
                  </div>

                  <div className="weekly-sun-times">
                    <span>
                      <Sunrise size={14} />
                      {formatSunTime(day.sunrise)}
                    </span>

                    <span>
                      <Sunset size={14} />
                      {formatSunTime(day.sunset)}
                    </span>
                  </div>

                  <div className="weekly-uv">
                    <span className="weekly-uv-label">UV</span>
                    <strong>
                      {Number.isFinite(day.uv) ? Math.round(day.uv) : "—"}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="forecast-attribution">
        <Wind size={14} />
        <span>Weather forecast data provided by Open-Meteo.</span>
      </footer>
    </section>
  );
}

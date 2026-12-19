import { createContext, useContext, useEffect, useState } from "react";
import { getWeather } from "../services/weatherservice";

const WeatherContext = createContext(null);

const SETTINGS_KEY = "weatherly-settings";

const DEFAULT_SETTINGS = {
  appearance: "automatic",
  manualTheme: "cloudy",
  temperatureUnit: "celsius",
  autoLocation: true,
  notifications: {
    weatherUpdates: true,
    severeAlerts: true,
    dailySummary: false,
  },
};

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");

    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...(saved.notifications || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function WeatherProvider({ children }) {
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [settings, setSettings] = useState(readSettings);

  const {
    appearance,
    manualTheme,
    temperatureUnit,
    autoLocation,
    notifications,
  } = settings;

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  async function updateLocation(place) {
    setLocation(place);
    setLoading(true);
    setError("");

    try {
      const data = await getWeather(place.latitude, place.longitude);

      setWeather(data);
      localStorage.setItem("weatherly-location", JSON.stringify(place));

      return data;
    } catch {
      setError("Unable to load weather. Please try again.");
      throw new Error("Unable to load weather.");
    } finally {
      setLoading(false);
    }
  }

  function setAppearance(value) {
    setSettings((previous) => ({
      ...previous,
      appearance: value,
    }));
  }

  function setManualTheme(value) {
    setSettings((previous) => ({
      ...previous,
      manualTheme: value,
    }));
  }

  function setTemperatureUnit(value) {
    setSettings((previous) => ({
      ...previous,
      temperatureUnit: value,
    }));
  }

  function setAutoLocation(value) {
    setSettings((previous) => ({
      ...previous,
      autoLocation: value,
    }));
  }

  function updateNotificationPreferences(value) {
    setSettings((previous) => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        ...value,
      },
    }));
  }

  function convertTemperature(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      return null;
    }

    if (temperatureUnit === "fahrenheit") {
      return (Number(value) * 9) / 5 + 32;
    }

    return Number(value);
  }

  function formatTemperature(value) {
    const converted = convertTemperature(value);

    if (converted === null) return "--";

    return `${Math.round(converted)}°${temperatureUnit === "celsius" ? "C" : "F"}`;
  }

  function requestDeviceLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Location is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const place = {
            name: "Your Location",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          try {
            await updateLocation(place);
            resolve(place);
          } catch (locationError) {
            reject(locationError);
          }
        },
        () => {
          setError(
            "Location permission unavailable. Please check your browser settings.",
          );
          reject(new Error("Location permission unavailable."));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 300000,
        },
      );
    });
  }

  useEffect(() => {
    let cancelled = false;

    async function initializeLocation() {
      const savedLocation = localStorage.getItem("weatherly-location");

      if (savedLocation) {
        try {
          const place = JSON.parse(savedLocation);

          if (!cancelled) {
            await updateLocation(place);
          }

          return;
        } catch {
          localStorage.removeItem("weatherly-location");
        }
      }

      if (!autoLocation) return;

      if (!navigator.geolocation) {
        if (!cancelled) {
          setError("Location is not supported by this browser.");
        }
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (cancelled) return;

          await updateLocation({
            name: "Your Location",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          if (!cancelled) {
            setError("Location permission unavailable. Search for a place.");
          }
        },
      );
    }

    initializeLocation();

    return () => {
      cancelled = true;
    };
  }, [autoLocation]);

  return (
    <WeatherContext.Provider
      value={{
        location,
        weather,
        loading,
        error,

        appearance,
        manualTheme,
        temperatureUnit,
        autoLocation,
        notifications,

        setAppearance,
        setManualTheme,
        setTemperatureUnit,
        setAutoLocation,
        updateNotificationPreferences,

        convertTemperature,
        formatTemperature,
        requestDeviceLocation,
        updateLocation,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWeather() {
  const context = useContext(WeatherContext);

  if (!context) {
    throw new Error("useWeather must be used inside WeatherProvider");
  }

  return context;
}

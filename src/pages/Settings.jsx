import { useState } from "react";
import {
  Settings as SettingsIcon,
  Palette,
  Thermometer,
  MapPin,
  Bell,
  ShieldCheck,
  Sun,
  CloudSun,
  Moon,
  Info,
  Check,
  LocateFixed,
  ExternalLink,
  LoaderCircle,
} from "lucide-react";

import { useWeather } from "../context/WeatherContext";

const THEMES = [
  { id: "sunny", label: "Sunny", icon: Sun },
  { id: "rainy", label: "Rainy", icon: CloudSun },
  { id: "cloudy", label: "Cloudy", icon: CloudSun },
  { id: "night", label: "Night", icon: Moon },
];

export default function Settings() {
  const {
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
    requestDeviceLocation,
  } = useWeather();

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");

  const notificationPermission =
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported";

  async function handleLocationRequest() {
    setLocationLoading(true);
    setLocationMessage("");

    try {
      await requestDeviceLocation();
      setAutoLocation(true);
      setLocationMessage("Your device location has been updated.");
    } catch {
      setLocationMessage(
        "Location could not be accessed. Check your browser permission."
      );
    } finally {
      setLocationLoading(false);
    }
  }

  async function handleNotificationPermission() {
    if (!("Notification" in window)) {
      setNotificationMessage(
        "Your browser does not support notifications."
      );
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        setNotificationMessage("Browser notifications are enabled.");
      } else if (permission === "denied") {
        setNotificationMessage(
          "Notifications were blocked. You can change this in browser settings."
        );
      } else {
        setNotificationMessage("Notification permission was not granted.");
      }
    } catch {
      setNotificationMessage("Unable to request notification permission.");
    }
  }

  function toggleNotification(key) {
    updateNotificationPreferences({
      [key]: !notifications[key],
    });
  }

  return (
    <section className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">
            <SettingsIcon size={15} />
            PERSONALIZE YOUR EXPERIENCE
          </span>

          <h1>Settings</h1>

          <p>
            Make Weatherly feel right for you. Manage your appearance,
            temperature, location and notification preferences.
          </p>
        </div>

        <div className="settings-heading-icon">
          <SettingsIcon size={27} />
        </div>
      </div>

      <div className="settings-layout">
        <div className="settings-main">

          {/* Appearance */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Palette size={20} />
              </div>

              <div>
                <h2>Appearance</h2>
                <p>Choose how Weatherly looks throughout the day.</p>
              </div>
            </div>

            <div className="settings-choice-grid">
              <button
                type="button"
                className={`settings-choice ${
                  appearance === "automatic" ? "active" : ""
                }`}
                onClick={() => setAppearance("automatic")}
              >
                <div className="settings-choice-icon">
                  <Sun size={21} />
                </div>
                <strong>Automatic</strong>
                <span>Adapts to current weather and time.</span>
                {appearance === "automatic" && (
                  <Check className="settings-choice-check" size={17} />
                )}
              </button>

              <button
                type="button"
                className={`settings-choice ${
                  appearance === "atmospheric" ? "active" : ""
                }`}
                onClick={() => setAppearance("atmospheric")}
              >
                <div className="settings-choice-icon">
                  <CloudSun size={21} />
                </div>
                <strong>Atmospheric</strong>
                <span>Keep a calm, immersive atmosphere.</span>
                {appearance === "atmospheric" && (
                  <Check className="settings-choice-check" size={17} />
                )}
              </button>

              <button
                type="button"
                className={`settings-choice ${
                  appearance === "manual" ? "active" : ""
                }`}
                onClick={() => setAppearance("manual")}
              >
                <div className="settings-choice-icon">
                  <Moon size={21} />
                </div>
                <strong>Manual</strong>
                <span>Choose your preferred background.</span>
                {appearance === "manual" && (
                  <Check className="settings-choice-check" size={17} />
                )}
              </button>
            </div>

            {appearance === "manual" && (
              <div className="settings-theme-picker">
                <span className="settings-field-label">
                  Choose a background
                </span>

                <div className="settings-theme-options">
                  {THEMES.map((theme) => {
                    const Icon = theme.icon;

                    return (
                      <button
                        key={theme.id}
                        type="button"
                        className={`settings-theme-option ${
                          manualTheme === theme.id ? "active" : ""
                        }`}
                        onClick={() => setManualTheme(theme.id)}
                      >
                        <Icon size={18} />
                        {theme.label}
                        {manualTheme === theme.id && (
                          <Check size={15} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Temperature */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Thermometer size={20} />
              </div>

              <div>
                <h2>Temperature units</h2>
                <p>Choose how temperatures are displayed.</p>
              </div>
            </div>

            <div className="settings-unit-options">
              <button
                type="button"
                className={`settings-unit ${
                  temperatureUnit === "celsius" ? "active" : ""
                }`}
                onClick={() => setTemperatureUnit("celsius")}
              >
                <strong>°C</strong>
                <span>Celsius</span>
                {temperatureUnit === "celsius" && (
                  <Check size={17} />
                )}
              </button>

              <button
                type="button"
                className={`settings-unit ${
                  temperatureUnit === "fahrenheit" ? "active" : ""
                }`}
                onClick={() => setTemperatureUnit("fahrenheit")}
              >
                <strong>°F</strong>
                <span>Fahrenheit</span>
                {temperatureUnit === "fahrenheit" && (
                  <Check size={17} />
                )}
              </button>
            </div>
          </section>

          {/* Location */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <MapPin size={20} />
              </div>

              <div>
                <h2>Location preferences</h2>
                <p>Control how Weatherly accesses your location.</p>
              </div>
            </div>

            <div className="settings-option-row">
              <div className="settings-option-info">
                <strong>Automatic location</strong>
                <span>
                  Allow Weatherly to use your device location when available.
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={autoLocation}
                className={`settings-switch ${
                  autoLocation ? "enabled" : ""
                }`}
                onClick={() => setAutoLocation(!autoLocation)}
              >
                <span />
              </button>
            </div>

            <div className="settings-location-action">
              <button
                type="button"
                className="settings-secondary-button"
                onClick={handleLocationRequest}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <LoaderCircle className="settings-spin" size={17} />
                ) : (
                  <LocateFixed size={17} />
                )}

                {locationLoading ? "Locating..." : "Update device location"}
              </button>
            </div>

            {locationMessage && (
              <p className="settings-feedback">{locationMessage}</p>
            )}
          </section>

          {/* Notifications */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Bell size={20} />
              </div>

              <div>
                <h2>Notifications</h2>
                <p>Manage your preferred weather updates and alerts.</p>
              </div>
            </div>

            <div className="settings-option-list">
              <div className="settings-option-row">
                <div className="settings-option-info">
                  <strong>Weather updates</strong>
                  <span>Receive your preferred weather updates.</span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications.weatherUpdates}
                  className={`settings-switch ${
                    notifications.weatherUpdates ? "enabled" : ""
                  }`}
                  onClick={() => toggleNotification("weatherUpdates")}
                >
                  <span />
                </button>
              </div>

              <div className="settings-option-row">
                <div className="settings-option-info">
                  <strong>Severe weather alerts</strong>
                  <span>Keep severe weather warnings enabled.</span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications.severeAlerts}
                  className={`settings-switch ${
                    notifications.severeAlerts ? "enabled" : ""
                  }`}
                  onClick={() => toggleNotification("severeAlerts")}
                >
                  <span />
                </button>
              </div>

              <div className="settings-option-row">
                <div className="settings-option-info">
                  <strong>Daily weather summary</strong>
                  <span>Enable your preference for a daily summary.</span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications.dailySummary}
                  className={`settings-switch ${
                    notifications.dailySummary ? "enabled" : ""
                  }`}
                  onClick={() => toggleNotification("dailySummary")}
                >
                  <span />
                </button>
              </div>
            </div>

            <div className="settings-permission">
              <div>
                <strong>Browser notification permission</strong>
                <span>
                  {notificationPermission === "granted"
                    ? "Permission granted"
                    : notificationPermission === "denied"
                    ? "Permission blocked"
                    : notificationPermission === "unsupported"
                    ? "Not supported by this browser"
                    : "Permission not requested"}
                </span>
              </div>

              <button
                type="button"
                className="settings-secondary-button"
                onClick={handleNotificationPermission}
                disabled={
                  notificationPermission === "granted" ||
                  notificationPermission === "denied" ||
                  notificationPermission === "unsupported"
                }
              >
                {notificationPermission === "granted"
                  ? "Enabled"
                  : "Enable"}
              </button>
            </div>

            {notificationMessage && (
              <p className="settings-feedback">{notificationMessage}</p>
            )}
          </section>
        </div>

        {/* About */}
        <aside className="settings-sidebar">
          <section className="settings-about-card">
            <div className="settings-about-icon">
              <CloudSun size={30} />
            </div>

            <h2>Weatherly</h2>
            <p>Your weather, your world.</p>

            <div className="settings-version">
              <span>Application</span>
              <strong>Development build</strong>
            </div>

            <div className="settings-about-divider" />

            <div className="settings-about-info">
              <ShieldCheck size={17} />
              <div>
                <strong>Weather data</strong>
                <span>Powered by Open-Meteo</span>
              </div>
            </div>

            <a
              className="settings-about-link"
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo website
              <ExternalLink size={15} />
            </a>

            <div className="settings-about-divider" />

            <div className="settings-about-info">
              <Info size={17} />
              <div>
                <strong>Privacy</strong>
                <span>
                  Location access depends on your browser permission.
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
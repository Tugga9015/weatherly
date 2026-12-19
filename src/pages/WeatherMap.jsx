import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import {
  MapPin,
  LocateFixed,
  Layers3,
  CloudRain,
  Thermometer,
  Cloud,
  Wind,
  Plus,
  Minus,
  AlertCircle,
} from "lucide-react";

import { useWeather } from "../context/WeatherContext";

import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [9.082, 8.675];

const WEATHER_LAYERS = [
  {
    id: "precipitation_new",
    label: "Rain",
    Icon: CloudRain,
  },
  {
    id: "temp_new",
    label: "Temperature",
    Icon: Thermometer,
  },
  {
    id: "clouds_new",
    label: "Clouds",
    Icon: Cloud,
  },
  {
    id: "wind_new",
    label: "Wind",
    Icon: Wind,
  },
];

function MapUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, 9, {
        animate: true,
        duration: 1.2,
      });
    }
  }, [center, map]);

  return null;
}

function MapControls({ onLocate, locating }) {
  const map = useMap();

  return (
    <div className="weather-map-zoom-controls">
      <button type="button" aria-label="Zoom in" onClick={() => map.zoomIn()}>
        <Plus size={19} />
      </button>

      <button type="button" aria-label="Zoom out" onClick={() => map.zoomOut()}>
        <Minus size={19} />
      </button>

      <span className="weather-map-control-divider" />

      <button
        type="button"
        aria-label="Find my location"
        onClick={onLocate}
        disabled={locating}
        className={locating ? "is-locating" : ""}
      >
        <LocateFixed size={19} />
      </button>
    </div>
  );
}

export default function WeatherMap() {
  const { location, updateLocation } = useWeather();

  const [activeLayer, setActiveLayer] = useState("precipitation_new");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

  const coordinates = useMemo(() => {
    if (
      Number.isFinite(Number(location?.latitude)) &&
      Number.isFinite(Number(location?.longitude))
    ) {
      return [Number(location.latitude), Number(location.longitude)];
    }

    return DEFAULT_CENTER;
  }, [location?.latitude, location?.longitude]);

  const activeLayerInfo = WEATHER_LAYERS.find(
    (layer) => layer.id === activeLayer,
  );

  function handleLocate() {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await updateLocation({
            name: "Your Location",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        } catch {
          setLocationError("Unable to update your location.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocationError(
          "Location permission was unavailable. Check your browser settings.",
        );
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  }

  return (
    <section className="weather-map-page">
      <header className="weather-map-heading">
        <div>
          <span className="weather-map-eyebrow">
            <span />
            WEATHER EXPLORER
          </span>

          <h1>Weather Map</h1>

          <p>Explore weather conditions across locations around the world.</p>
        </div>

        <div className="weather-map-heading-icon">
          <Layers3 size={25} />
        </div>
      </header>

      <div className="weather-map-layout">
        <div className="weather-map-main">
          <div className="weather-map-topbar glass-surface">
            <div className="weather-map-location">
              <span className="weather-map-location-icon">
                <MapPin size={17} />
              </span>

              <div>
                <strong>{location?.name || "Explore the world"}</strong>
                <span>{location?.admin1 || "Interactive weather map"}</span>
              </div>
            </div>

            <div className="weather-map-live-indicator">
              <span />
              LIVE MAP
            </div>
          </div>

          <div className="weather-map-canvas">
            <MapContainer
              center={coordinates}
              zoom={location ? 9 : 5}
              scrollWheelZoom
              zoomControl={false}
              className="weather-leaflet-map"
            >
              <MapUpdater center={coordinates} />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {apiKey && (
                <TileLayer
                  key={activeLayer}
                  url={`https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${apiKey}`}
                  opacity={0.65}
                  attribution='Weather data &copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
                />
              )}

              <CircleMarker
                center={coordinates}
                radius={9}
                pathOptions={{
                  color: "#ffffff",
                  weight: 3,
                  fillColor: "#45a9ff",
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <strong>{location?.name || "Selected location"}</strong>
                  <br />
                  Current selected location
                </Popup>
              </CircleMarker>

              <MapControls onLocate={handleLocate} locating={locating} />
            </MapContainer>

            <div className="weather-map-layer-panel glass-surface">
              <div className="weather-map-panel-heading">
                <div>
                  <span>MAP LAYERS</span>
                  <h3>Weather conditions</h3>
                </div>

                <Layers3 size={18} />
              </div>

              <div className="weather-map-layer-options">
                {WEATHER_LAYERS.map(({ id, label, Icon }) => (
                  <button
                    type="button"
                    key={id}
                    className={
                      activeLayer === id
                        ? "weather-map-layer-option active"
                        : "weather-map-layer-option"
                    }
                    onClick={() => setActiveLayer(id)}
                    aria-pressed={activeLayer === id}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {!apiKey && (
                <div className="weather-map-key-notice">
                  <AlertCircle size={15} />
                  <span>
                    Add your OpenWeatherMap API key to activate weather
                    overlays.
                  </span>
                </div>
              )}
            </div>

            <div className="weather-map-active-layer glass-surface">
              <span className="weather-map-layer-dot" />
              <span>{activeLayerInfo?.label || "Weather"} layer selected</span>
            </div>
          </div>

          {locationError && (
            <div className="weather-map-error">
              <AlertCircle size={16} />
              <span>{locationError}</span>
            </div>
          )}

          <div className="weather-map-footer">
            <span>Map data © OpenStreetMap contributors</span>
            <span>Weather overlays © OpenWeatherMap</span>
          </div>
        </div>

        <aside className="weather-map-sidebar glass-surface">
          <div className="weather-map-sidebar-icon">
            <MapPin size={21} />
          </div>

          <span className="weather-map-sidebar-kicker">SELECTED LOCATION</span>

          <h2>{location?.name || "Explore the map"}</h2>

          <p>
            {location
              ? "Your selected weather location is displayed on the map."
              : "Move around the map to explore different places."}
          </p>

          <div className="weather-map-coordinate">
            <span>LATITUDE</span>
            <strong>{coordinates[0].toFixed(4)}°</strong>
          </div>

          <div className="weather-map-coordinate">
            <span>LONGITUDE</span>
            <strong>{coordinates[1].toFixed(4)}°</strong>
          </div>

          <button
            type="button"
            className="weather-map-locate-button"
            onClick={handleLocate}
            disabled={locating}
          >
            <LocateFixed size={17} />
            {locating ? "Locating..." : "Use my location"}
          </button>
        </aside>
      </div>
    </section>
  );
}

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useWeather } from "./context/WeatherContext";

import Overview from "./pages/Overview";
import Forecast from "./pages/Forecast";
import WeatherMap from "./pages/WeatherMap";
import SavedLocations from "./pages/SavedLocations";
import Settings from "./pages/Settings";

const RAINY_CODES = [
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99,
];

const BACKGROUNDS = {
  sunny: "/backgrounds/sunny.jpg",
  rainy: "/backgrounds/rainy.jpg",
  cloudy: "/backgrounds/cloudy.jpg",
  night: "/backgrounds/night.jpg",
};

function WeatherLayout() {
  const { weather, appearance, manualTheme } = useWeather();

  const current = weather?.current;
  const weatherCode = current?.weather_code;

  let weatherTheme = "cloudy";

  if (current?.is_day === 0) {
    weatherTheme = "night";
  } else if (RAINY_CODES.includes(weatherCode)) {
    weatherTheme = "rainy";
  } else if ([0, 1].includes(weatherCode)) {
    weatherTheme = "sunny";
  } else if ([2, 3, 45, 48].includes(weatherCode)) {
    weatherTheme = "cloudy";
  }

  let activeTheme = weatherTheme;

  if (appearance === "atmospheric") {
    activeTheme = "cloudy";
  } else if (appearance === "manual") {
    activeTheme = manualTheme;
  }

  const background = BACKGROUNDS[activeTheme] || BACKGROUNDS.cloudy;

  return (
    <div
      className="weather-app"
      data-weather-theme={activeTheme}
      data-appearance={appearance}
      style={{
        "--weather-background": `url("${background}")`,
      }}
    >
      <div className="weather-overlay" />

      <div className="weather-content">
        <Navbar />

        <main className="page-container">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/forecast" element={<Forecast />} />
            <Route path="/map" element={<WeatherMap />} />
            <Route path="/saved" element={<SavedLocations />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <WeatherLayout />
    </BrowserRouter>
  );
}

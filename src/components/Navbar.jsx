import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  CloudSun,
  LayoutDashboard,
  CalendarDays,
  Map as MapIcon,
  Bookmark,
  Settings,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Forecast", path: "/forecast", icon: CalendarDays },
  { name: "Map", path: "/map", icon: MapIcon },
  { name: "Saved Locations", path: "/saved", icon: Bookmark },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      closeMenu();
    }
  }

  return (
    <header
      className={`weather-navbar ${menuOpen ? "menu-open" : ""}`}
      onKeyDown={handleKeyDown}
    >
      <NavLink
        to="/"
        className="weather-brand"
        aria-label="Weatherly home"
        onClick={closeMenu}
      >
        <span className="brand-icon">
          <CloudSun size={29} strokeWidth={1.8} />
        </span>

        <span className="brand-copy">
          <strong>Weatherly</strong>
          <small>YOUR WEATHER, YOUR WORLD</small>
        </span>
      </NavLink>

      <nav
        id="weather-navigation"
        className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}
        aria-label="Main navigation"
      >
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            onClick={closeMenu}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        className="mobile-menu-button"
        onClick={() => setMenuOpen((previous) => !previous)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="weather-navigation"
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
    </header>
  );
}

# Weatherly

**Your Weather, Your World.**

A smarter, more atmospheric way to experience the weather.

[**Live Application**](https://weatherly-pi-ten.vercel.app/) · [**GitHub Repository**](https://github.com/Tugga9015/weatherly)

---

## Overview

Weatherly is a modern weather application that brings together live weather information, intelligent location support, detailed forecasts, interactive maps, and an immersive visual experience.

Its dynamic interface adapts to changing weather conditions and the time of day, creating a more engaging way to explore the weather.

## Features

### Live Weather Information

Get essential weather conditions and environmental information, including:

- Current temperature and weather conditions
- Feels-like temperature
- Humidity and wind conditions
- Atmospheric pressure and visibility
- UV index and precipitation probability
- Sunrise and sunset information
- Available air-quality information

### Forecasts

Plan ahead with detailed weather predictions:

- Hourly weather forecasts
- Seven-day weather forecasts
- Daily temperature variations
- Precipitation information and weather trends

### Location Intelligence

Explore weather conditions wherever you are:

- Automatic device-based location detection
- Location search and discovery
- Support for cities, towns, villages, and smaller settlements
- Save and manage favourite locations

### Interactive Weather Maps

Explore geographical weather information through an interactive mapping experience powered by Leaflet and OpenStreetMap.

### Dynamic Visual Experience

Weatherly features an atmospheric interface designed to respond to the environment:

- Weather-responsive backgrounds
- Day and night visual transitions
- Modern glassmorphism components
- Interactive weather cards
- Glass-style navigation
- Responsive layouts across different screen sizes

### Cross-Platform Experience

Weatherly is designed to work across multiple platforms:

| Platform | Availability |
|---|---|
| Web | Live on Vercel |
| Progressive Web App | Installable on supported devices and browsers |
| Android | Installable APK build available |

The Android application is packaged with Capacitor, while GitHub Actions automates the APK build process.

The current automated APK is a debug build for testing and personal installation, not a production-signed Play Store release.

## Technology Stack

**Frontend**
- React
- JavaScript
- Vite
- Tailwind CSS
- React Router
- Lucide React

**Weather and Location**
- Open-Meteo API
- Open-Meteo Geocoding API

**Mapping**
- Leaflet
- React Leaflet
- OpenStreetMap

**Application and Deployment**
- Progressive Web App
- Capacitor
- GitHub Actions
- Vercel

## Performance and Accessibility

Weatherly incorporates application-shell caching and supported weather-response caching to improve the experience when connectivity is interrupted.

Previously cached resources may remain available offline. Fresh weather information, location searches, and online map resources require an internet connection.

The interface is responsive and designed to provide a consistent experience across desktop, tablet, and mobile devices.

## Live Application

Experience Weatherly:

[https://weatherly-pi-ten.vercel.app/](https://weatherly-pi-ten.vercel.app/)

## Acknowledgements

Weatherly is made possible by the services and open-source technologies that support its experience.

- [Open-Meteo](https://open-meteo.com/) — Weather and geographical data.
- [OpenStreetMap](https://www.openstreetmap.org/) — Open geographical mapping data.
- [Leaflet](https://leafletjs.com/) — Interactive mapping library.
- [React](https://react.dev/) — Frontend development library.
- [Vercel](https://vercel.com/) — Application deployment.

---

**Weatherly — Your Weather, Your World.**

*Designed to make every forecast feel closer.*

# ClimateIntel — Premium Weather Intelligence Dashboard

A custom-designed, highly cinematic weather intelligence dashboard inspired by the elegant layout of **Apple Weather**, the fluid elements of **Microsoft Fluent UI**, and modern **Glassmorphism** visual themes.

---

## 🌟 Main Highlights & Features

### 1. Smart Autocomplete & Voice Search
*   **Geocoding Matcher:** Real-time debounced matching as you type.
*   **Browser-Native Voice Search:** Built-in Speech Recognition search. Tap the microphone icon, say a city name, and instantly jump to its location page.
*   **Current Geolocation Tracking:** On-demand GPS client pin placement matching your physical coordinate area.
*   **Recent History:** Stays saved on your client, letting you swap back and forth easily.

### 2. High-Fidelity Climate Simulation Fallback
*   If you don't have an API key configured (or the OpenWeather servers fail), the dashboard automatically is designed to fall back to a **high-fidelity local climate simulator engine**.
*   Using latitude and longitude coordinates, it models realistic cyclic thermal curves, relative humidity offsets, and wind directions so that maps, bar charts, and insights remain beautiful and interactive.

### 3. Apple Weather-Inspired 7-Day Thermal Sliders
*   Each of the 7 forecast days holds an active horizontal colored gradient gauge showing the daily relative minimum and maximum temperatures against the absolute boundaries of the week.

### 4. Interactive Weather Maps (Leaflet.js)
*   Equipped with zoom controls, custom pulse vectors, and layered toggles for **Temperature isotherms**, **Precipitation radar reflections**, **Wind streamline breezes**, and **Scattered cloud decks**.

### 5. Multi-Tab Analytics Engine (Recharts)
*   **Temperatures Area charts** with illuminated glows.
*   **Humidity Bar charts** representing moisture.
*   **Wind Line charts** displaying directional speeds.
*   **AQI / UV charts** showing atmospheric stress.

### 6. Dynamic Atmospheric Backdrops
*   Includes drifting procedural cloud vapors, linear falling raindrops, floating snowflakes, and thunderstorms that sync backdrops to active weather readings.

### 7. Progressive Web Application (PWA)
*   Features a custom manifest and standard offline services worker enabling asset caching, stand-alone loading screens, and standalone operations.

---

## 🛠️ Tech Stack & Directory Structure

*   **Core:** React 19 + TypeScript + Vite 6
*   **Styling:** Tailwind CSS 4 + Glassmorphism Backdrop Blurs
*   **Analytics:** Recharts Area, Line, and Bar models
*   **Maps Engine:** Leaflet.js Geodesic overlays
*   **Typography:** Inter UI + JetBrains Mono
*   **Icons:** Lucide React

```text
src/
 ├── components/
 │    ├── AirQualitySection.tsx       # Pollutant safe standards indicators
 │    ├── CitySearch.tsx              # Autocomplete search, voice speech record, and GPS
 │    ├── CurrentWeatherSection.tsx   # Core temperature hero, ticking local clock, and bento values
 │    ├── DailyForecastSection.tsx    # Vertical 7-day Apple-styled thermal sliding lines
 │    ├── HourlyForecastSection.tsx   # Horizontally scrolling weather cards ticker
 │    ├── SettingsFavoritesPanel.tsx  # Unit systems toggle, dark/light presets, and favorite lists
 │    ├── WeatherAnalyticsSection.tsx # Recharts interactive analytics graphs
 │    ├── WeatherEffects.tsx          # Kinetic procedural rain, snow, thunder, and wind particles
 │    ├── WeatherIcon.tsx             # Customized mapping tool for Lucide weather indicators
 │    └── WeatherMap.tsx              # Leaflet geographic maps & weather layers
 ├── services/
 │    └── weatherApi.ts               # OpenWeather fetch adapters, timeouts, retries, and simulates
 ├── utils/
 │    └── insights.ts                 # Cognitive rule-based weather advice selectors
 ├── types.ts                         # Declarative data types
 ├── App.tsx                          # App master controller
 └── main.tsx                         # App entry point
```

---

## ⚙️ Secrets Configuration (AI Studio UI)

To link live global satellite telemetries instead of the high-fidelity simulator, simply add your credentials to the editor sidebar parameter:

1.  Open the **Secrets** or **Environment Variables** panel in Google AI Studio.
2.  Define:
    ```env
    VITE_OPENWEATHER_API_KEY="your_api_token"
    ```
3.  Refresh the browser. The dashboard indicator will automatically toggle from `Simulation Radar` to `Live Radar` mode!

---

## 📱 Installation & PWA Support

ClimateIntel is fully compatible with stand-alone shortcuts on both desktop and mobile platforms:
1.  Open the development preview page.
2.  Click the **Add to Home Screen** or **Install App** button from the URL address bar.
3.  Launch the standalone client. It will automatically cache resources for offline loading!

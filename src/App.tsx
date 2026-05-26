/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { getDashboardData, getReverseGeocode, isApiKeyValid } from './services/weatherApi';
import { CurrentWeather, HourlyForecastItem, DailyForecastItem, AirQualityData, WeatherAlert, FavoriteCity, AppSettings } from './types';

// Importing custom components
import WeatherEffects from './components/WeatherEffects';
import CitySearch from './components/CitySearch';
import CurrentWeatherSection from './components/CurrentWeatherSection';
import HourlyForecastSection from './components/HourlyForecastSection';
import DailyForecastSection from './components/DailyForecastSection';
import AirQualitySection from './components/AirQualitySection';
import WeatherMap from './components/WeatherMap';
import WeatherAnalyticsSection from './components/WeatherAnalyticsSection';
import SmartWeatherInsights from './components/SmartWeatherInsights';
import SettingsFavoritesPanel from './components/SettingsFavoritesPanel';

// Icon imports
import { 
  CloudSnow, 
  Settings, 
  MapPin, 
  HelpCircle, 
  AlertTriangle, 
  Globe, 
  Info, 
  Sparkles, 
  Loader2, 
  ChevronRight 
} from 'lucide-react';

export default function App() {
  // 1. Core State
  const [coords, setCoords] = useState<{ lat: number; lon: number }>({ lat: 40.7128, lon: -74.0060 }); // Default New York
  const [cityName, setCityName] = useState<string>('New York');
  
  const [weatherState, setWeatherState] = useState<{
    current: CurrentWeather | null;
    hourly: HourlyForecastItem[];
    daily: DailyForecastItem[];
    aqi: AirQualityData | null;
    alerts: WeatherAlert[];
    simulated: boolean;
  }>({
    current: null,
    hourly: [],
    daily: [],
    aqi: null,
    alerts: [],
    simulated: true
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Default configuration settings
  const [settings, setSettings] = useState<AppSettings>({
    unit: 'C',
    theme: 'dark',
    language: 'en'
  });

  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [showKeylessAlert, setShowKeylessAlert] = useState<boolean>(true);

  // 2. Load settings and favorite cities from localStorage on mount
  useEffect(() => {
    // A. Favorite cities local persistence load
    const savedFavs = localStorage.getItem('weather_fav_cities');
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error('Failed to parse favorites', e);
      }
    } else {
      // Seed default cities so the user has immediate access to gorgeous setups
      const defaults: FavoriteCity[] = [
        { id: 'london-gb', name: 'London', country: 'GB', coords: { lat: 51.5074, lon: -0.1278 } },
        { id: 'tokyo-jp', name: 'Tokyo', country: 'JP', coords: { lat: 35.6762, lon: 139.6503 } },
        { id: 'sydney-au', name: 'Sydney', country: 'AU', coords: { lat: -33.8688, lon: 151.2093 } }
      ];
      setFavorites(defaults);
      localStorage.setItem('weather_fav_cities', JSON.stringify(defaults));
    }

    // B. Settings load
    const savedSettings = localStorage.getItem('weather_app_settings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }

    // C. Fire automatic current geolocation coordinates request
    onTriggerGeolocation();

  }, []);

  // Save settings on changes
  const updateSettingsHandler = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('weather_app_settings', JSON.stringify(newSettings));
  };

  // 3. Main Geocoder lookup and weather trigger
  const selectLocalCity = (city: { name: string; lat: number; lon: number; country: string }) => {
    setCoords({ lat: city.lat, lon: city.lon });
    setCityName(city.name);
  };

  // 4. Fetch Weather coordinates hook
  useEffect(() => {
    const fetchWeather = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fullData = await getDashboardData(coords.lat, coords.lon, cityName);
        setWeatherState({
          current: fullData.current,
          hourly: fullData.hourly,
          daily: fullData.daily,
          aqi: fullData.aqi,
          alerts: fullData.alerts,
          simulated: fullData.simulated
        });
      } catch (err: any) {
        console.error('Dashboard state failed to load', err);
        setError('Weather telemetry failed to reconcile. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeather();
  }, [coords, cityName]);

  // Handle Geolocation lookup
  const onTriggerGeolocation = () => {
    if (!navigator.geolocation) {
      console.warn('Geolocation is supported not in this browser.');
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setCoords({ lat, lon });
        
        // Reverse geocode latitude/longitude to name
        try {
          const rev = await getReverseGeocode(lat, lon);
          if (rev) {
            setCityName(rev.name);
          } else {
            setCityName('My Location');
          }
        } catch (e) {
          setCityName('My Location');
        }
        setIsLoadingLocation(false);
      },
      (geoError) => {
        console.log('User denied geocode query, default London/New York coordinates holds.', geoError);
        setIsLoadingLocation(false);
      },
      { timeout: 7000 }
    );
  };

  // 5. Favorites Toggle Logic
  const handleToggleFavorite = (city: { name: string; lat: number; lon: number; country: string }) => {
    const id = `${city.name.toLowerCase()}-${city.country.toLowerCase()}`;
    const exists = favorites.some((f) => f.lat === city.lat && f.lon === city.lon);

    let updated: FavoriteCity[] = [];
    if (exists) {
      updated = favorites.filter((f) => !(f.lat === city.lat && f.lon === city.lon));
    } else {
      updated = [
        ...favorites,
        {
          id,
          name: city.name,
          country: city.country,
          coords: { lat: city.lat, lon: city.lon }
        }
      ];
    }
    setFavorites(updated);
    localStorage.setItem('weather_fav_cities', JSON.stringify(updated));
  };

  const handleRemoveFavoriteById = (id: string) => {
    const updated = favorites.filter((f) => f.id !== id);
    setFavorites(updated);
    localStorage.setItem('weather_fav_cities', JSON.stringify(updated));
  };

  const isFavoriteHandler = (lat: number, lon: number): boolean => {
    return favorites.some((f) => Math.abs(f.coords.lat - lat) < 0.005 && Math.abs(f.coords.lon - lon) < 0.005);
  };

  // Convert celsius to chosen unit
  const formatTemp = (c: number) => {
    return settings.unit === 'F' ? `${Math.round(c * 1.8 + 32)}°` : `${Math.round(c)}°`;
  };

  // 6. Theme computing rules
  // Standard CSS class selectors
  const isLightMode = settings.theme === 'light';
  
  // Weather dynamic matching configurations
  const weatherCondition = weatherState.current?.condition || 'Clouds';
  const getDynamicThemeClass = (): string => {
    if (settings.theme === 'light') return 'bg-slate-50 text-slate-800';
    if (settings.theme === 'dark') return 'bg-slate-950 text-slate-100 dark';
    
    // Dynamic matching
    const cond = weatherCondition.toLowerCase();
    if (cond.includes('clear') || cond.includes('sun')) {
      return 'bg-gradient-to-b from-sky-950 via-slate-950 to-slate-950 text-slate-100 dark';
    }
    if (cond.includes('rain') || cond.includes('drizzle')) {
      return 'bg-gradient-to-b from-indigo-950 via-slate-950 to-neutral-950 text-slate-100 dark';
    }
    if (cond.includes('snow') || cond.includes('ice')) {
      return 'bg-gradient-to-b from-zinc-900 via-slate-950 to-zinc-950 text-slate-100 dark';
    }
    return 'bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 text-slate-100 dark';
  };

  const dashboardThemeClass = getDynamicThemeClass();

  return (
    <div className={`min-h-screen relative flex flex-col transition-all duration-1000 ${dashboardThemeClass} overflow-x-hidden pb-12`}>
      
      {/* Cinematic Bento Grid Glows */}
      {settings.theme !== 'light' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,#1e293b_0%,transparent_50%),radial-gradient(circle_at_80%_70%,#0f172a_0%,transparent_50%)] pointer-events-none z-0" />
      )}

      {/* Dynamic kinetic weather background overlay emitter */}
      {settings.theme !== 'light' && (
        <WeatherEffects condition={weatherCondition} />
      )}

      {/* Global Toast warnings if running in Keyless Simulated mode */}
      {showKeylessAlert && weatherState.simulated && (
        <div className="relative top-0 w-full z-50 bg-amber-500/15 border-b border-amber-500/25 px-4 py-2.5 backdrop-blur-md flex items-center justify-between text-[11px] text-amber-400 font-mono font-medium md:px-8">
          <div className="flex items-center gap-2 pr-4 text-left">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
            <span>
              Simulation Mode Active: Add **VITE_OPENWEATHER_API_KEY** under Secrets panel in AI Studio to stream live satellite imagery. Showing high-fidelity offline charts.
            </span>
          </div>
          <button 
            onClick={() => setShowKeylessAlert(false)}
            className="p-1 rounded hover:bg-white/10 text-amber-400 transition-colors uppercase text-[10px] cursor-pointer"
          >
            Acknowledge [X]
          </button>
        </div>
      )}

      {/* Primary Toolbar Navbar Header */}
      <header className="relative w-full border-b border-black/15 dark:border-white/5 bg-white/75 dark:bg-black/25 backdrop-blur-xl z-40 px-4 py-3.5 md:px-8 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-blue-600 text-white shadow shadow-blue-600/20 flex-shrink-0">
            <CloudSnow className="w-5 h-5 animate-bounce-slow" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-sans font-black dark:text-white text-slate-900 tracking-tight leading-none">
              ClimateIntel
            </h1>
            <p className="text-[10px] font-mono text-slate-500 dark:text-blue-300 mr-2 block mt-1 uppercase font-bold">
              Weather Intelligence Protocol
            </p>
          </div>
        </div>

        {/* Global Toolbar buttons */}
        <div className="flex items-center gap-2">
          {/* Geolocation marker indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/10 dark:bg-white/5 border border-transparent dark:border-white/5 text-[10px] font-mono text-gray-500 dark:text-gray-400">
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span>Zone (GPS):</span>
            <span className="font-bold text-slate-800 dark:text-white">{coords.lat.toFixed(2)}, {coords.lon.toFixed(2)}</span>
          </div>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2.5 rounded-xl bg-slate-900/10 dark:bg-white/5 hover:bg-slate-900/20 dark:hover:bg-white/10 text-slate-800 dark:text-gray-200 border border-black/10 dark:border-white/5 transition-all shadow-sm cursor-pointer"
            title="Open Control Panel Panel"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Dashboard Bento Grid Container */}
      <main className="relative flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:px-8 flex flex-col gap-6 z-10">
        
        {/* Search bar container */}
        <div className="w-full">
          <CitySearch 
            onSelectCity={selectLocalCity}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            isFavorite={isFavoriteHandler}
            onGetCurrentLocation={onTriggerGeolocation}
            isLoadingLocation={isLoadingLocation}
          />
        </div>

        {/* Dynamic Skeleton Loader or loaded layouts */}
        {isLoading ? (
          /* Premium apple weather structured skeleton loaders */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse select-none">
            
            {/* Left column loading bars */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="h-44 rounded-3xl bg-slate-900/20 border border-white/5" />
              <div className="h-44 rounded-3xl bg-slate-900/25 border border-white/5" />
              <div className="h-64 rounded-3xl bg-slate-900/20 border border-white/5" />
            </div>

            {/* Right column loading bars */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="h-[300px] rounded-3xl bg-slate-900/20 border border-white/5" />
              <div className="h-44 rounded-3xl bg-slate-900/25 border border-white/5" />
              <div className="h-[250px] rounded-3xl bg-slate-900/20 border border-white/5" />
            </div>

          </div>
        ) : error ? (
          /* Error feedback panel */
          <div className="rounded-3xl border border-rose-500/20 bg-rose-500/5 p-8 text-center max-w-lg mx-auto flex flex-col items-center gap-4 py-12 select-none shadow-xl">
            <AlertTriangle className="w-12 h-12 text-rose-500 animate-bounce" />
            <span className="font-extrabold text-white text-lg tracking-tight">Climatic Connection Timeout</span>
            <p className="font-sans text-xs text-red-200 leading-relaxed -mt-2">
              {error}
            </p>
            <button 
              onClick={() => { setCoords({ lat: 51.5074, lon: -0.1278 }); setCityName('London'); }}
              className="mt-2.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
            >
              Reset to London
            </button>
          </div>
        ) : (
          /* Core Loaded Dashboard Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* ===================================================
                 COLUMN LEFT: Current block, hourly line, daily 7d
                =================================================== */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              
              {/* CURRENT WEATHER OVERVIEW */}
              {weatherState.current && (
                <CurrentWeatherSection 
                  weather={weatherState.current}
                  unit={settings.unit}
                  language={settings.language}
                />
              )}

              {/* HOURLY FORECAST SLIDERS */}
              {weatherState.hourly.length > 0 && (
                <HourlyForecastSection 
                  hourly={weatherState.hourly}
                  unit={settings.unit}
                />
              )}

              {/* 7-DAY FORECAST ROWS */}
              {weatherState.daily.length > 0 && (
                <DailyForecastSection 
                  daily={weatherState.daily}
                  unit={settings.unit}
                />
              )}

            </div>

            {/* ===================================================
                 COLUMN RIGHT: Leaflet Interactive Map, Air pollution diagnostics, Analytics Area Chart, Smart Recommendations
                =================================================== */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              
              {/* INTERACTIVE SATELLITE MAP */}
              <div className="w-full">
                <WeatherMap 
                  lat={coords.lat}
                  lon={coords.lon}
                  cityName={cityName}
                  simulated={weatherState.simulated}
                  theme={settings.theme === 'light' ? 'light' : 'dark'}
                />
              </div>

              {/* AIR QUALITY EXPOSURE DIAGNOSTIC BOX */}
              {weatherState.aqi && (
                <AirQualitySection aqiData={weatherState.aqi} />
              )}

              {/* RECHARTS WEATHER ANALYTICS MULTI-TAB PANEL */}
              {weatherState.hourly.length > 0 && (
                <WeatherAnalyticsSection 
                  hourly={weatherState.hourly}
                  daily={weatherState.daily}
                  unit={settings.unit}
                />
              )}

              {/* SMART CLIMATIC INSIGHTS COGNITIVE ADVISOR */}
              {weatherState.current && (
                <SmartWeatherInsights 
                  current={weatherState.current}
                  hourly={weatherState.hourly}
                  daily={weatherState.daily}
                  aqi={weatherState.aqi}
                  alerts={weatherState.alerts}
                />
              )}

            </div>

          </div>
        )}

      </main>

      {/* Settings favorites drawer overlay modal modal */}
      <SettingsFavoritesPanel 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettingsHandler}
        favorites={favorites}
        onRemoveFavorite={handleRemoveFavoriteById}
        onSelectCity={(city) => { setCoords({ lat: city.lat, lon: city.lon }); setCityName(city.name); }}
        isSimulated={weatherState.simulated}
      />

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { CurrentWeather, TempUnit } from '../types';
import WeatherIcon from './WeatherIcon';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Sun, 
  Compass, 
  Eye, 
  Gauge, 
  TrendingUp, 
  Clock 
} from 'lucide-react';

interface CurrentWeatherSectionProps {
  weather: CurrentWeather;
  unit: TempUnit;
  language: string;
}

export default function CurrentWeatherSection({ weather, unit, language }: CurrentWeatherSectionProps) {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  // 1. Convert Celsius to unit
  const displayTemp = (c: number) => {
    if (unit === 'F') {
      return `${Math.round(c * 1.8 + 32)}°F`;
    }
    return `${Math.round(c)}°C`;
  };

  // Convert wind speed to km/h or mph
  const displayWind = (mps: number) => {
    if (unit === 'F') {
      return `${Math.round(mps * 2.237)} mph`;
    }
    return `${Math.round(mps * 3.6)} km/h`;
  };

  // 2. Local ticking clock adjusted for the city's timezone offset
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Calculate local time for the selected city using its timezone offset in seconds
      // OpenWeather timezone is seconds shift from UTC
      const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
      const localTime = new Date(utcTime + (weather.timezone * 1000));
      
      setTimeStr(localTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
      
      const langOption = language === 'es' ? 'es-ES' : language === 'fr' ? 'fr-FR' : language === 'de' ? 'de-DE' : 'en-US';
      setDateStr(localTime.toLocaleDateString(langOption, { 
        weekday: 'long', 
        month: 'short', 
        day: 'numeric' 
      }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [weather.timezone, language]);

  // Format sunrise/sunset times
  const formatSunTime = (timestamp: number) => {
    // OpenWeather timestamps are in seconds
    const utcDate = new Date(timestamp * 1000 + (weather.timezone * 1000));
    // Since we adjust, we format output using UTC locale functions to reflect correct local hour of event
    return utcDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  };

  const getWindDirectionName = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round((deg % 360) / 45) % 8;
    return directions[idx];
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      
      {/* Prime glass hero widget for core temperature */}
      <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:justify-between gap-6 shadow-2xl hover:scale-[1.01] transition-all duration-300">
        
        {/* Left column: Name, condition, ticking clock */}
        <div className="text-center sm:text-left min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-blue-300 font-mono select-none">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span>Local Time:</span>
            <span className="font-semibold text-white tracking-widest">{timeStr}</span>
          </div>

          <div className="mt-4 flex items-center justify-center sm:justify-start gap-2.5 min-w-0 w-full truncate">
            <h1 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl font-sans font-bold text-white tracking-tight leading-snug break-words truncate">
              {weather.city}
            </h1>
            <span className="text-xs sm:text-sm font-mono font-bold uppercase py-0.5 px-1.5 rounded bg-white/10 border border-white/10 text-gray-300 select-none flex-shrink-0">
              {weather.country}
            </span>
          </div>
          
          <p className="mt-1.5 font-sans text-xs sm:text-sm text-gray-300 font-medium">
            {dateStr}
          </p>

          <p className="mt-5 text-sm font-sans tracking-wide text-gray-100 select-none capitalize">
            {weather.description}
          </p>
        </div>

        {/* Right column: Gigantic visual temperature reading */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 flex-shrink-0">
          <div className="bg-white/5 border border-white/5 rounded-2xl p-3 flex items-center justify-center shadow-inner">
            <WeatherIcon iconCode={weather.icon} size={72} />
          </div>
          <div className="text-center sm:text-right">
            <div className="text-6xl sm:text-7xl font-sans font-extrabold text-white tracking-tighter drop-shadow-[0_4px_12px_rgba(255,255,255,0.1)]">
              {displayTemp(weather.temp)}
            </div>
            <div className="text-xs font-mono text-blue-300/80 mt-1 select-none flex items-center justify-center sm:justify-end gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Feels Like:</span>
              <span className="text-white font-semibold">{displayTemp(weather.feelsLike)}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Bento grid containing accessory climatic weather readings */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        
        {/* 1. Barometric Pressure */}
        <div className="group rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center gap-3.5 hover:scale-[1.03] hover:bg-white/10 hover:border-white/25 transition-all duration-300 shadow-md">
          <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 group-hover:scale-105 transition-transform flex-shrink-0">
            <Gauge className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Pressure</div>
            <div className="text-sm font-bold text-gray-100 truncate font-mono mt-0.5">{weather.pressure} <span className="text-xs font-normal">hPa</span></div>
          </div>
        </div>

        {/* 2. Hydration percentage index */}
        <div className="group rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center gap-3.5 hover:scale-[1.03] hover:bg-white/10 hover:border-white/25 transition-all duration-300 shadow-md">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-105 transition-transform flex-shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Humidity</div>
            <div className="text-sm font-bold text-gray-100 truncate font-mono mt-0.5">{weather.humidity}%</div>
          </div>
        </div>

        {/* 3. Wind velocity & compass pointer directions */}
        <div className="group rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center gap-3.5 hover:scale-[1.03] hover:bg-white/10 hover:border-white/25 transition-all duration-300 shadow-md">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition-transform flex-shrink-0">
            <Wind className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Wind Velocity</div>
            <div className="text-sm font-bold text-gray-100 truncate font-mono mt-0.5 flex items-center gap-1">
              <span>{displayWind(weather.windSpeed)}</span>
              <Compass 
                className="w-3.5 h-3.5 text-emerald-400 select-none flex-shrink-0"
                style={{ transform: `rotate(${weather.windDeg}deg)` }}
                title={`Wind degree: ${weather.windDeg}°`}
              />
              <span className="text-[10px] text-gray-400">({getWindDirectionName(weather.windDeg)})</span>
            </div>
          </div>
        </div>

        {/* 4. Optical horizontal visibility */}
        <div className="group rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center gap-3.5 hover:scale-[1.03] hover:bg-white/10 hover:border-white/25 transition-all duration-300 shadow-md">
          <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400 group-hover:scale-105 transition-transform flex-shrink-0">
            <Eye className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Visibility</div>
            <div className="text-sm font-bold text-gray-100 truncate font-mono mt-0.5">{(weather.visibility / 1000).toFixed(1)} <span className="text-xs font-normal">km</span></div>
          </div>
        </div>

        {/* 5. Sunrise sequence */}
        <div className="group rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center gap-3.5 hover:scale-[1.03] hover:bg-white/10 hover:border-white/25 transition-all duration-300 shadow-md">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-105 transition-transform flex-shrink-0">
            <Sun className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Sunrise</div>
            <div className="text-xs sm:text-sm font-bold text-gray-100 truncate font-mono mt-0.5">{formatSunTime(weather.sunrise)}</div>
          </div>
        </div>

        {/* 6. Sunset sequence */}
        <div className="group rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-4 flex items-center gap-3.5 hover:scale-[1.03] hover:bg-white/10 hover:border-white/25 transition-all duration-300 shadow-md">
          <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 group-hover:scale-105 transition-transform flex-shrink-0">
            <Sun className="w-5 h-5 opacity-70 rotate-180" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Sunset</div>
            <div className="text-xs sm:text-sm font-bold text-gray-100 truncate font-mono mt-0.5">{formatSunTime(weather.sunset)}</div>
          </div>
        </div>

      </div>

    </div>
  );
}

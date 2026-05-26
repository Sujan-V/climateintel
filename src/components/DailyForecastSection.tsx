/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DailyForecastItem, TempUnit } from '../types';
import WeatherIcon from './WeatherIcon';
import { CalendarDays, CloudRain } from 'lucide-react';

interface DailyForecastSectionProps {
  daily: DailyForecastItem[];
  unit: TempUnit;
}

export default function DailyForecastSection({ daily, unit }: DailyForecastSectionProps) {
  
  // Format temperatures depending on Celsius/Fahrenheit units
  const formatTemp = (celsius: number) => {
    if (unit === 'F') {
      return Math.round(celsius * 1.8 + 32);
    }
    return Math.round(celsius);
  };

  // Compute absolute minimum and maximum values across the entire 7 days for our thermal sliders
  const allMins = daily.map(d => d.tempMin);
  const allMaxs = daily.map(d => d.tempMax);
  const weeklyMin = Math.min(...allMins);
  const weeklyMax = Math.max(...allMaxs);
  const weeklyRange = weeklyMax - weeklyMin || 1;

  return (
    <div className="flex flex-col gap-4 w-full rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl hover:scale-[1.01] transition-all duration-300">
      
      {/* Title */}
      <div className="flex items-center gap-1.5 font-sans font-semibold text-xs uppercase tracking-wider text-teal-400 select-none">
        <CalendarDays className="w-4 h-4 text-teal-400" />
        <span>7-Day Climatic Forecast</span>
      </div>

      {/* Days Rows */}
      <div className="flex flex-col gap-2">
        {daily.map((day, index) => {
          // Calculate percentages for Apple Weather style thermal horizontal bars
          const minPercent = ((day.tempMin - weeklyMin) / weeklyRange) * 100;
          const maxPercent = ((day.tempMax - weeklyMin) / weeklyRange) * 100;
          const barWidth = Math.max(8, maxPercent - minPercent);

          const hasRainProb = day.pop > 0.15;

          return (
            <div
              key={`${day.timestamp}-${index}`}
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors select-none group"
            >
              
              {/* Day identity */}
              <div className="w-24 flex-shrink-0 min-w-0">
                <span className="text-sm font-semibold text-gray-100 block truncate leading-tight group-hover:text-teal-300 transition-colors">
                  {day.dayName}
                </span>
                <span className="text-[10px] font-mono text-gray-400 block mt-0.5">
                  {day.dateLabel}
                </span>
              </div>

              {/* Weather icon & rain pop indicator */}
              <div className="flex items-center gap-2.5 w-16 flex-shrink-0">
                <WeatherIcon iconCode={day.icon} size={22} />
                
                {hasRainProb ? (
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold text-sky-400">
                    <CloudRain className="w-2.5 h-2.5" />
                    {Math.round(day.pop * 100)}%
                  </span>
                ) : (
                  <span className="w-6" />
                )}
              </div>

              {/* Weather condition status */}
              <div className="hidden sm:block flex-1 truncate min-w-0 pr-1.5">
                <span className="text-xs text-gray-300 capitalize text-left block">
                  {day.description}
                </span>
              </div>

              {/* Apple Weather inspired relative thermal sliding range indicator */}
              <div className="flex items-center gap-2 flex-grow max-w-[200px] sm:max-w-[150px] font-mono font-semibold text-xs text-right">
                
                {/* Min Temp Label */}
                <span className="text-gray-400 w-8 inline-block">
                  {formatTemp(day.tempMin)}°
                </span>
                
                {/* Visual Relative slider gauge track */}
                <div className="relative h-2 w-14 sm:w-20 rounded-full bg-black/45 overflow-hidden flex-grow flex-shrink-0">
                  <div 
                    className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 via-teal-300 to-amber-500 shadow-sm"
                    style={{
                      left: `${minPercent}%`,
                      width: `${barWidth}%`
                    }}
                  />
                </div>

                {/* Max Temp Label */}
                <span className="text-gray-100 w-8 inline-block">
                  {formatTemp(day.tempMax)}°
                </span>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

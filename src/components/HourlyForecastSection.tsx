/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HourlyForecastItem, TempUnit } from '../types';
import WeatherIcon from './WeatherIcon';
import { CalendarRange, Sparkles } from 'lucide-react';

interface HourlyForecastSectionProps {
  hourly: HourlyForecastItem[];
  unit: TempUnit;
}

export default function HourlyForecastSection({ hourly, unit }: HourlyForecastSectionProps) {
  
  // Format temperatures depending on Celsius/Fahrenheit units
  const formatTemp = (celsius: number) => {
    if (unit === 'F') {
      return `${Math.round(celsius * 1.8 + 32)}°`;
    }
    return `${Math.round(celsius)}°`;
  };

  return (
    <div className="flex flex-col gap-3.5 w-full rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl hover:scale-[1.01] transition-all duration-300">
      
      {/* Title block */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-sans font-semibold text-xs uppercase tracking-wider text-blue-400">
          <CalendarRange className="w-4 h-4 text-blue-400" />
          <span>Hourly Forecast Timeline</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-mono text-gray-400 font-medium">
          <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
          <span>Horizontal scrolling card</span>
        </div>
      </div>

      {/* Horizontal slider bar */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20 scrollbar-track-transparent">
        {hourly.map((item, index) => {
          return (
            <div
              key={`${item.timestamp}-${index}`}
              className="flex flex-col items-center justify-between min-w-[70px] flex-shrink-0 rounded-xl bg-white/5 border border-white/5 p-3 hover:bg-white/10 hover:border-white/10 transition-all shadow-md group text-center select-none"
            >
              {/* Hour time string */}
              <span className="text-[11px] font-mono text-gray-300 group-hover:text-white font-medium">
                {item.time}
              </span>

              {/* Animated icon indicator */}
              <div className="my-3 flex items-center justify-center transform group-hover:scale-110 transition-transform">
                <WeatherIcon iconCode={item.icon} size={28} />
              </div>

              {/* Temperature */}
              <span className="text-sm font-bold text-gray-100 font-sans tracking-tight">
                {formatTemp(item.temp)}
              </span>

              {/* Humidity or wind rate micro detail */}
              <span className="text-[9px] font-mono font-medium text-blue-300 mt-1">
                {item.humidity}% hum
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
}

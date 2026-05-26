/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Sun, 
  Moon, 
  Cloud, 
  CloudSun, 
  CloudMoon, 
  CloudRain, 
  CloudDrizzle, 
  CloudLightning, 
  Snowflake, 
  Wind, 
  Compass 
} from 'lucide-react';

interface WeatherIconProps {
  iconCode: string;
  size?: number;
  className?: string;
}

export default function WeatherIcon({ iconCode, size = 24, className = "" }: WeatherIconProps) {
  const code = iconCode || '01d';

  // Map OpenWeather icon code to custom animated Lucide icons
  switch (code.slice(0, 2)) {
    case '01': // Clear Sky
      if (code.endsWith('d')) {
        return (
          <Sun 
            size={size} 
            className={`text-amber-400 animate-spin-slow filter drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] ${className}`} 
          />
        );
      } else {
        return (
          <Moon 
            size={size} 
            className={`text-indigo-200 animate-pulse-slow filter drop-shadow-[0_0_6px_rgba(199,210,254,0.4)] ${className}`} 
          />
        );
      }
    case '02': // Few Clouds
      if (code.endsWith('d')) {
        return (
          <div className="relative inline-block">
            <CloudSun 
              size={size} 
              className={`text-sky-300 animate-float ${className}`} 
            />
            <Sun 
              size={size * 0.5} 
              className="text-amber-400 absolute top-[-2px] right-[-2px] animate-pulse" 
            />
          </div>
        );
      } else {
        return (
          <div className="relative inline-block">
            <CloudMoon 
              size={size} 
              className={`text-indigo-300 animate-float ${className}`} 
            />
            <Moon 
              size={size * 0.4} 
              className="text-indigo-100 absolute top-[0px] right-[0px] animate-pulse" 
            />
          </div>
        );
      }
    case '03': // Scattered Clouds
    case '04': // Broken / Overcast Clouds
      return (
        <Cloud 
          size={size} 
          className={`text-gray-300 dark:text-gray-400 animate-float ${className}`} 
        />
      );
    case '09': // Shower Rain
      return (
        <CloudRain 
          size={size} 
          className={`text-cyan-400 animate-rain ${className}`} 
        />
      );
    case '10': // Rain
      return (
        <div className="relative inline-block">
          <CloudRain 
            size={size} 
            className={`text-sky-400 animate-rain ${className}`} 
          />
          {code.endsWith('d') && (
            <Sun 
              size={size * 0.45} 
              className="absolute top-[-3px] right-[-3px] text-amber-500/80 animate-spin-slow" 
            />
          )}
        </div>
      );
    case '11': // Thunderstorm
      return (
        <CloudLightning 
          size={size} 
          className={`text-purple-400 animate-bounce-slow ${className}`} 
        />
      );
    case '13': // Snow
      return (
        <Snowflake 
          size={size} 
          className={`text-sky-100 animate-spin-slow ${className}`} 
        />
      );
    case '50': // Mist / Fog
      return (
        <Wind 
          size={size} 
          className={`text-teal-300 animate-pulse ${className}`} 
        />
      );
    default:
      return (
        <Compass 
          size={size} 
          className={`text-sky-400 animate-pulse ${className}`} 
        />
      );
  }
}

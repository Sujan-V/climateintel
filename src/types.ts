/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WeatherCoordinates {
  lat: number;
  lon: number;
}

export interface CurrentWeather {
  city: string;
  country: string;
  temp: number; // in Celsius or Fahrenheit
  feelsLike: number;
  humidity: number; // percentage
  windSpeed: number; // m/s or mph
  windDeg: number;
  pressure: number; // hPa
  visibility: number; // meters
  sunrise: number; // UTC timestamp
  sunset: number; // UTC timestamp
  condition: string; // Weather main (Cloudy, Rain, etc)
  description: string; // Detail description
  icon: string; // Icon code
  coords: WeatherCoordinates;
  timezone: number; // Timezone shift in seconds from UTC
}

export interface HourlyForecastItem {
  time: string; // formatted e.g., "14:00"
  timestamp: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
  uvIndex?: number;
}

export interface DailyForecastItem {
  dayName: string; // e.g. "Monday"
  dateLabel: string; // e.g. "May 27"
  timestamp: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  description: string;
  icon: string;
  pop: number; // Rain probability (0 to 1)
}

export interface AirQualityData {
  aqi: number; // 1 to 5 (1 = Good, 5 = Very Poor)
  pm2_5: number; // PM2.5 (mcg/m3)
  pm10: number; // PM10 (mcg/m3)
  co: number; // CO
  no2: number; // NO2
  o3: number; // O3
  so2: number; // SO2
  nh3: number; // NH3
}

export interface FavoriteCity {
  id: string; // Unique id (or "lat-lon" or query)
  name: string;
  country: string;
  state?: string;
  coords: WeatherCoordinates;
  temp?: number; // Cached temp for display
  condition?: string; // Cached condition for grid
}

export interface WeatherAlert {
  sender: string;
  event: string;
  start: number;
  end: number;
  description: string;
}

export interface WeatherDashboardState {
  currentWeather: CurrentWeather | null;
  hourlyForecast: HourlyForecastItem[];
  dailyForecast: DailyForecastItem[];
  airQuality: AirQualityData | null;
  alerts: WeatherAlert[];
  isLoading: boolean;
  error: string | null;
}

export type TempUnit = 'C' | 'F';
export type AppTheme = 'dynamic' | 'light' | 'dark';

export interface AppSettings {
  unit: TempUnit;
  theme: AppTheme;
  language: string;
}

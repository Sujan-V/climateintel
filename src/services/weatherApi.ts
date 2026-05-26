/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurrentWeather, HourlyForecastItem, DailyForecastItem, AirQualityData, WeatherAlert, WeatherCoordinates } from '../types';

// Read API Key from Vite env
const API_KEY = (import.meta as any).env.VITE_OPENWEATHER_API_KEY || '';

// Clean key from placeholder values
export const isApiKeyValid = (): boolean => {
  return typeof API_KEY === 'string' && API_KEY.trim() !== '' && API_KEY !== 'YOUR_API_KEY' && API_KEY !== 'undefined';
};

const BASE_URL = 'https://api.openweathermap.org';

// Simple fetch wrapper with timeout & retries
async function fetchWithRetry(url: string, retries = 2, timeout = 5000): Promise<any> {
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);
      
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(id);
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('API_KEY_INVALID');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (err: any) {
      if (err.message === 'API_KEY_INVALID') {
        throw err;
      }
      if (i === retries) {
        throw err;
      }
      // Small wait before retry
      await new Promise(resolve => setTimeout(resolve, 500 * (i + 1)));
    }
  }
}

// Check coordinates and match a high-fidelity mock weather template
function generateMockWeather(lat: number, lon: number, cityName = 'Custom Location'): {
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  aqi: AirQualityData;
  alerts: WeatherAlert[];
} {
  // Determine climate profile based on latitude
  let baseTemp = 15; // default temperate
  let mainCondition = 'Cloudy';
  let desc = 'partly cloudy';
  let icon = '03d';
  let hum = 72;
  let windSp = 4.2;
  
  const absLat = Math.abs(lat);
  if (absLat < 15) {
    // Tropical
    baseTemp = 28 + Math.sin(Date.now() / 1e8) * 3;
    mainCondition = 'Rain';
    desc = 'tropical thunder shower';
    icon = '10d';
    hum = 85;
    windSp = 5.5;
  } else if (absLat > 60) {
    // Polar / Subpolar
    baseTemp = -2 + Math.cos(Date.now() / 1e8) * 5;
    mainCondition = 'Snow';
    desc = 'light powdery snow';
    icon = '13d';
    hum = 88;
    windSp = 6.1;
  } else if (absLat > 35 && absLat <= 60) {
    // High-Temperate (e.g. London, Paris, New York)
    baseTemp = 12 + Math.sin(Date.now() / 1e8) * 4;
    mainCondition = 'Clouds';
    desc = 'scatereed clouds';
    icon = '04d';
    hum = 75;
    windSp = 4.8;
  } else {
    // Warm Temperate / Subtropical (e.g. Tokyo, Sydney)
    baseTemp = 21 + Math.sin(Date.now() / 1e8) * 5;
    mainCondition = 'Clear';
    desc = 'clear sky';
    icon = '01d';
    hum = 55;
    windSp = 2.5;
  }

  const currentCoords: WeatherCoordinates = { lat, lon };

  const current: CurrentWeather = {
    city: cityName,
    country: absLat < 15 ? 'BR' : absLat > 60 ? 'NO' : absLat > 35 ? 'GB' : 'JP',
    temp: Math.round(baseTemp * 10) / 10,
    feelsLike: Math.round((baseTemp + (hum > 70 ? 1 : -1)) * 10) / 10,
    humidity: hum,
    windSpeed: windSp,
    windDeg: 210,
    pressure: 1013,
    visibility: 10000,
    sunrise: Math.floor(Date.now() / 1000) - 18000,
    sunset: Math.floor(Date.now() / 1000) + 22000,
    condition: mainCondition,
    description: desc,
    icon,
    coords: currentCoords,
    timezone: 3600
  };

  // Generate 24 hourly steps
  const hourly: HourlyForecastItem[] = [];
  for (let i = 0; i < 24; i++) {
    const hrTime = new Date();
    hrTime.setHours(hrTime.getHours() + i);
    const hrString = hrTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    
    // diurnal temp cycle
    const hourFactor = Math.sin((hrTime.getHours() - 6) / 24 * Math.PI * 2);
    const tempOffset = hourFactor * 4;
    
    hourly.push({
      time: hrString,
      timestamp: Math.floor(hrTime.getTime() / 1000),
      temp: Math.round((baseTemp + tempOffset) * 10) / 10,
      feelsLike: Math.round((baseTemp + tempOffset - 0.5) * 10) / 10,
      humidity: Math.min(100, Math.max(20, Math.round(hum - hourFactor * 10))),
      windSpeed: Math.round((windSp + Math.random() * 2) * 10) / 10,
      condition: i % 8 === 0 ? 'Rain' : mainCondition,
      icon: i % 8 === 0 ? '10d' : icon,
      uvIndex: Math.max(0, Math.round(Math.max(0, hourFactor) * 8))
    });
  }

  // Generate 7 days forecast
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const daily: DailyForecastItem[] = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date();
    dayDate.setDate(dayDate.getDate() + i);
    
    // Vary base temp randomly across days
    const dayVariance = Math.sin(i * 1.5) * 2;
    const itemDayName = weekdays[dayDate.getDay()];
    const itemDateLabel = dayDate.toLocaleDateString([], { month: 'short', day: 'numeric' });

    daily.push({
      dayName: i === 0 ? 'Today' : itemDayName,
      dateLabel: itemDateLabel,
      timestamp: Math.floor(dayDate.getTime() / 1000),
      tempMin: Math.round((baseTemp + dayVariance - 4) * 10) / 10,
      tempMax: Math.round((baseTemp + dayVariance + 5) * 10) / 10,
      humidity: Math.round(hum + Math.sin(i) * 5),
      windSpeed: Math.round((windSp + Math.cos(i)) * 10) / 10,
      condition: i % 3 === 0 ? 'Clouds' : i % 5 === 0 ? 'Rain' : mainCondition,
      description: i % 3 === 0 ? 'scattered clouds' : i % 5 === 0 ? 'moderate rain' : desc,
      icon: i % 3 === 0 ? '03d' : i % 5 === 0 ? '09d' : icon,
      pop: i % 5 === 0 ? 0.82 : i % 3 === 0 ? 0.25 : 0.02
    });
  }

  // Generate AQI
  const aqi: AirQualityData = {
    aqi: Math.min(5, Math.max(1, Math.round(absLat % 5) + 1)),
    pm2_5: Math.round(absLat * 0.4 + 5),
    pm10: Math.round(absLat * 0.7 + 10),
    co: Math.round(200 + absLat * 5),
    no2: Math.round(15 + absLat * 0.3),
    o3: Math.round(45 + Math.sin(Date.now() / 1e8) * 15),
    so2: Math.round(2 + absLat * 0.1),
    nh3: Math.round(1.5 + absLat * 0.05)
  };

  const alerts: WeatherAlert[] = [];
  if (aqi.aqi >= 4) {
    alerts.push({
      sender: 'National Environmental Agency',
      event: 'Poor Air Quality Alert',
      start: Date.now() / 1000 - 3600,
      end: Date.now() / 1000 + 43200,
      description: 'The AQI is currently reaching poor levels. Sensitive groups should wear masks outdoors and avoid strenuous exercise.'
    });
  }
  if (baseTemp > 30) {
    alerts.push({
      sender: 'Meteorological Department',
      event: 'Excessive Heat Advisory',
      start: Date.now() / 1000,
      end: Date.now() / 1000 + 14400,
      description: 'Extremely high daytime temperatures expected. Drink plenty of fluids, seek shade, and monitor vulnerable individuals.'
    });
  }

  return { current, hourly, daily, aqi, alerts };
}

// 1. Get coordinates for a text query
export async function getCoordsForCity(cityQuery: string): Promise<{ name: string; country: string; state?: string; lat: number; lon: number }[]> {
  if (!isApiKeyValid()) {
    // Keyless simulation mode geocoding: return common cities or mock match
    const normalized = cityQuery.toLowerCase().trim();
    const mockDb = [
      { name: 'London', country: 'GB', lat: 51.5074, lon: -0.1278, state: 'England' },
      { name: 'New York', country: 'US', lat: 40.7128, lon: -74.0060, state: 'New York' },
      { name: 'Tokyo', country: 'JP', lat: 35.6762, lon: 139.6503, state: 'Tokyo Prefecture' },
      { name: 'Sydney', country: 'AU', lat: -33.8688, lon: 151.2093, state: 'New South Wales' },
      { name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522, state: 'Île-de-France' },
      { name: 'Mumbai', country: 'IN', lat: 19.0760, lon: 72.8777, state: 'Maharashtra' },
      { name: 'Dubai', country: 'AE', lat: 25.2048, lon: 55.2708, state: 'Dubai' },
      { name: 'Singapore', country: 'SG', lat: 1.3521, lon: 103.8198, state: 'Central Region' },
    ];
    
    const results = mockDb.filter(c => c.name.toLowerCase().includes(normalized));
    if (results.length > 0) return results;
    
    // Dynamic query maker
    return [{
      name: cityQuery.charAt(0).toUpperCase() + cityQuery.slice(1),
      country: 'US',
      lat: 37.7749 + (Math.random() - 0.5) * 5,
      lon: -122.4194 + (Math.random() - 0.5) * 5,
      state: 'Demo State'
    }];
  }

  try {
    const url = `${BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(cityQuery)}&limit=5&appid=${API_KEY}`;
    const data = await fetchWithRetry(url);
    if (Array.isArray(data)) {
      return data.map(item => ({
        name: item.name,
        country: item.country,
        state: item.state,
        lat: item.lat,
        lon: item.lon
      }));
    }
    return [];
  } catch (err) {
    console.warn('Geocoding failed, using simulation search', err);
    return getCoordsForCity(''); // Falls back to empty suggestion filter
  }
}

// 2. Get city for latitude/longitude
export async function getReverseGeocode(lat: number, lon: number): Promise<{ name: string; country: string } | null> {
  if (!isApiKeyValid()) {
    return { name: 'Local Spot', country: 'Earth' };
  }
  try {
    const url = `${BASE_URL}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`;
    const data = await fetchWithRetry(url);
    if (Array.isArray(data) && data.length > 0) {
      return {
        name: data[0].name,
        country: data[0].country
      };
    }
    return null;
  } catch (err) {
    console.error('Reverse geocoding error:', err);
    return null;
  }
}

// 3. Main dashboard loader: gathers weather, forecast, and air pollution in one parallel batch
export async function getDashboardData(lat: number, lon: number, customCityName?: string): Promise<{
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  aqi: AirQualityData;
  alerts: WeatherAlert[];
  simulated: boolean;
}> {
  if (!isApiKeyValid()) {
    console.log(`OpenWeatherMap API key key is invalid or empty. Booting weather simulation for (${lat}, ${lon})`);
    const mock = generateMockWeather(lat, lon, customCityName || 'Simulation City');
    return { ...mock, simulated: true };
  }

  try {
    // Fetch parallel endpoints
    const weatherUrl = `${BASE_URL}/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const forecastUrl = `${BASE_URL}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const pollutionUrl = `${BASE_URL}/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

    const [weatherRaw, forecastRaw, pollutionRaw] = await Promise.all([
      fetchWithRetry(weatherUrl),
      fetchWithRetry(forecastUrl),
      fetchWithRetry(pollutionUrl).catch(() => null) // Air Quality is optional-graceful
    ]);

    // Parse current weather
    const current: CurrentWeather = {
      city: customCityName || weatherRaw.name || 'Current Spot',
      country: weatherRaw.sys?.country || '',
      temp: weatherRaw.main?.temp ?? 0,
      feelsLike: weatherRaw.main?.feels_like ?? 0,
      humidity: weatherRaw.main?.humidity ?? 0,
      windSpeed: weatherRaw.wind?.speed ?? 0,
      windDeg: weatherRaw.wind?.deg ?? 0,
      pressure: weatherRaw.main?.pressure ?? 0,
      visibility: weatherRaw.visibility ?? 10000,
      sunrise: weatherRaw.sys?.sunrise ?? 0,
      sunset: weatherRaw.sys?.sunset ?? 0,
      condition: weatherRaw.weather?.[0]?.main ?? 'Clouds',
      description: weatherRaw.weather?.[0]?.description ?? 'clouds',
      icon: weatherRaw.weather?.[0]?.icon ?? '03d',
      coords: { lat, lon },
      timezone: weatherRaw.timezone ?? 0
    };

    // Parse hourly forecast (extract first 24 hours from the 5-day list, spaced 3-hourly in the API)
    const hourly: HourlyForecastItem[] = [];
    const forecastList = forecastRaw.list || [];
    
    // Fetch first 8 slots (covers 24 hours)
    for (let i = 0; i < Math.min(16, forecastList.length); i++) {
      const item = forecastList[i];
      const dt = new Date(item.dt * 1000);
      const hourStr = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      
      hourly.push({
        time: hourStr,
        timestamp: item.dt,
        temp: item.main?.temp ?? 0,
        feelsLike: item.main?.feels_like ?? 0,
        humidity: item.main?.humidity ?? 0,
        windSpeed: item.wind?.speed ?? 0,
        condition: item.weather?.[0]?.main ?? 'Clouds',
        icon: item.weather?.[0]?.icon ?? '03d'
      });
    }

    // Parse 7-day forecast (Map / Aggregate the 5-day/3-hour forecast forecast items by calendar day)
    const dailyMap: { [key: string]: typeof forecastList } = {};
    forecastList.forEach((item: any) => {
      const dt = new Date(item.dt * 1000);
      const dateKey = dt.toDateString();
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = [];
      }
      dailyMap[dateKey].push(item);
    });

    const daily: DailyForecastItem[] = [];
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    Object.keys(dailyMap).slice(0, 7).forEach((key, index) => {
      const dayItems = dailyMap[key];
      const firstItem = dayItems[0];
      
      let tempMin = Infinity;
      let tempMax = -Infinity;
      let humiditySum = 0;
      let windSpeedSum = 0;
      let popMax = 0;

      dayItems.forEach((item: any) => {
        if (item.main.temp_min < tempMin) tempMin = item.main.temp_min;
        if (item.main.temp_max > tempMax) tempMax = item.main.temp_max;
        humiditySum += item.main.humidity;
        windSpeedSum += item.wind.speed;
        if (item.pop > popMax) popMax = item.pop;
      });

      const dayDate = new Date(firstItem.dt * 1000);
      const isToday = index === 0;

      daily.push({
        dayName: isToday ? 'Today' : weekdays[dayDate.getDay()],
        dateLabel: dayDate.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        timestamp: firstItem.dt,
        tempMin: Math.round(tempMin * 10) / 10,
        tempMax: Math.round(tempMax * 10) / 10,
        humidity: Math.round(humiditySum / dayItems.length),
        windSpeed: Math.round((windSpeedSum / dayItems.length) * 10) / 10,
        condition: firstItem.weather?.[0]?.main ?? 'Clouds',
        description: firstItem.weather?.[0]?.description ?? 'clouds',
        icon: firstItem.weather?.[0]?.icon ?? '04d',
        pop: popMax
      });
    });

    // Parse Air Quality
    let aqi: AirQualityData = {
      aqi: 2,
      pm2_5: 12.5,
      pm10: 22.0,
      co: 250,
      no2: 8.5,
      o3: 48.0,
      so2: 1.2,
      nh3: 0.8
    };

    if (pollutionRaw && pollutionRaw.list && pollutionRaw.list.length > 0) {
      const components = pollutionRaw.list[0].components || {};
      aqi = {
        aqi: pollutionRaw.list[0].main?.aqi ?? 2,
        pm2_5: components.pm2_5 ?? 0,
        pm10: components.pm10 ?? 0,
        co: components.co ?? 0,
        no2: components.no2 ?? 0,
        o3: components.o3 ?? 0,
        so2: components.so2 ?? 0,
        nh3: components.nh3 ?? 0
      };
    }

    const alerts: WeatherAlert[] = [];
    // OpenWeather provides alerts in "One Call" API, but in standard 2.5 API we can calculate alerts in our clean insights panel structure
    if (aqi.aqi >= 4) {
      alerts.push({
        sender: 'EPA Intelligence Service',
        event: 'High Air Pollution Alert',
        start: Date.now() / 1000,
        end: Date.now() / 1000 + 86400,
        description: 'Atmospheric PM2.5 concentrations are exceeding recommended thresholds. Limit prolonged physical ventilation outside.'
      });
    }

    return {
      current,
      hourly,
      daily,
      aqi,
      alerts,
      simulated: false
    };

  } catch (err: any) {
    console.error('Real weather API call failed, falling back to weather simulation', err);
    // Graceful fallback to simulator
    const mock = generateMockWeather(lat, lon, customCityName || 'Fallback City');
    return { ...mock, simulated: true };
  }
}

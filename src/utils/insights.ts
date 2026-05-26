/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurrentWeather, HourlyForecastItem, DailyForecastItem, AirQualityData } from '../types';

export interface WeatherInsight {
  type: 'danger' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  category: 'precipitation' | 'uv' | 'aqi' | 'activity' | 'wind' | 'temperature';
}

export function generateSmartInsights(
  current: CurrentWeather,
  hourly: HourlyForecastItem[],
  daily: DailyForecastItem[],
  aqi: AirQualityData | null
): WeatherInsight[] {
  const insights: WeatherInsight[] = [];

  // 1. Precipitation & Umbrella Check
  const isCurrentlyRaining = current.condition.toLowerCase().includes('rain') || current.condition.toLowerCase().includes('drizzle');
  const rainInHourly = hourly.slice(0, 12).some(h => h.condition.toLowerCase().includes('rain') || h.condition.toLowerCase().includes('drizzle') || h.icon.startsWith('10') || h.icon.startsWith('09'));
  const dailyRainRisk = daily[0]?.pop ? daily[0].pop > 0.5 : false;

  if (isCurrentlyRaining) {
    insights.push({
      type: 'danger',
      title: 'Rain Warning',
      message: 'It is currently raining. An umbrella and waterproof gear are highly recommended.',
      category: 'precipitation'
    });
  } else if (rainInHourly || dailyRainRisk) {
    insights.push({
      type: 'warning',
      title: 'Umbrella Recommended',
      message: 'Showers are forecasted in the next few hours. Keep an umbrella closely accessible today.',
      category: 'precipitation'
    });
  }

  // 2. Air Quality Insights
  if (aqi) {
    const aqiLevel = aqi.aqi;
    if (aqiLevel >= 4) {
      insights.push({
        type: 'danger',
        title: 'Poor Air Quality',
        message: `High pollution (AQI: ${aqiLevel}/5). Avoid prolonged vigorous outdoor excursions. Sensitive groups should wear protective masks.`,
        category: 'aqi'
      });
    } else if (aqiLevel === 3) {
      insights.push({
        type: 'warning',
        title: 'Moderate Air Quality',
        message: 'Air quality is moderate (AQI: 3/5). Extremely sensitive individuals should consider limiting heavy outdoor exertion.',
        category: 'aqi'
      });
    } else {
      insights.push({
        type: 'success',
        title: 'Excellent Air Quality',
        message: 'Air quality is clean and refreshing. An exceptional day to ventilate indoors or go for scenic walks!',
        category: 'aqi'
      });
    }
  }

  // 3. Temperature & Clothing Recommendations
  const temp = current.temp;
  if (temp > 33) {
    insights.push({
      type: 'danger',
      title: 'Extreme Heat Danger',
      message: 'Temperatures are excessively high. Stay hydrated, prioritize shaded air-conditioned environments, and reduce direct solar exposure.',
      category: 'temperature'
    });
  } else if (temp > 26) {
    insights.push({
      type: 'info',
      title: 'Warm Climate clothing',
      message: 'Weather is warm. Opt for light, loose cotton fabrics, and stay hydrated throughout your routine.',
      category: 'temperature'
    });
  } else if (temp < 10 && temp >= 0) {
    insights.push({
      type: 'warning',
      title: 'Chilly Climate',
      message: 'It feels cold outdoors. Dress in layered thermal attire, wearing windbreakers, gloves, or scarves.',
      category: 'temperature'
    });
  } else if (temp < 0) {
    insights.push({
      type: 'danger',
      title: 'Sub-Zero Freeze Warning',
      message: 'Freezing temperatures observed. Thermal insulation and thick coats are mandatory to prevent severe frostbite.',
      category: 'temperature'
    });
  }

  // 4. UV Index Check
  // Check any hourly item for high UV
  const highUvItem = hourly.slice(0, 12).find(h => h.uvIndex && h.uvIndex >= 6);
  if (highUvItem) {
    insights.push({
      type: 'warning',
      title: 'High Solar UV Index',
      message: `UV index peaks high at ${highUvItem.uvIndex} around midday. Apply SPF 30+ sunscreen, wear protective sunglasses, and shield head.`,
      category: 'uv'
    });
  }

  // 5. Wind Speeds
  const ws = current.windSpeed;
  if (ws > 12) {
    insights.push({
      type: 'danger',
      title: 'Severe Gale Wind',
      message: `High wind velocities (~${ws} m/s). Secure loose outdoor objects, and be cautious of falling branches, particularly during travel.`,
      category: 'wind'
    });
  } else if (ws > 7) {
    insights.push({
      type: 'warning',
      title: 'Moderate Gusty Breeze',
      message: `Strong wind breezes (~${ws} m/s). Windward elements will fly; good support for sailing, but hold onto light items.`,
      category: 'wind'
    });
  }

  // 6. Overall Outdoor Activity Recommendation
  let activityScore = 100;
  let deductions: string[] = [];

  if (temp > 32) {
    activityScore -= 40;
    deductions.push('extreme high temp');
  }
  if (temp < 6) {
    activityScore -= 30;
    deductions.push('cold temperatures');
  }
  if (isCurrentlyRaining) {
    activityScore -= 50;
    deductions.push('ongoing rain showers');
  } else if (rainInHourly) {
    activityScore -= 20;
    deductions.push('probabilistic precipitation');
  }
  if (aqi && aqi.aqi >= 4) {
    activityScore -= 40;
    deductions.push('poor airborne quality');
  }
  if (ws > 10) {
    activityScore -= 25;
    deductions.push('strong gusty winds');
  }

  const finalScore = Math.max(0, activityScore);
  
  if (finalScore >= 80) {
    insights.push({
      type: 'success',
      title: 'Outdoor Activity: Highly Recommended',
      message: `Perfect score (${finalScore}%)! Optimal conditions for outdoor running, soccer, cycling, or picnics under beautiful skies.`,
      category: 'activity'
    });
  } else if (finalScore >= 50) {
    insights.push({
      type: 'info',
      title: 'Outdoor Activity: Moderate',
      message: `Acceptable score (${finalScore}%). Minor interruptions expected due to: ${deductions.join(', ')}. Stay prepared.`,
      category: 'activity'
    });
  } else {
    insights.push({
      type: 'warning',
      title: 'Outdoor Activity: Avoid or Indoors',
      message: `Low score (${finalScore}%). It is highly advised to favor indoor workout routines and remote relaxation due to: ${deductions.join(', ')}.`,
      category: 'activity'
    });
  }

  return insights;
}

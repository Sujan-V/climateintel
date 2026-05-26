/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CurrentWeather, HourlyForecastItem, DailyForecastItem, AirQualityData, WeatherAlert } from '../types';
import { generateSmartInsights, WeatherInsight } from '../utils/insights';
import { 
  Sparkles, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  ShieldAlert, 
  Activity, 
  Umbrella, 
  Sun, 
  Wind, 
  Thermometer, 
  AlertOctagon 
} from 'lucide-react';

interface SmartWeatherInsightsProps {
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  aqi: AirQualityData | null;
  alerts: WeatherAlert[];
}

export default function SmartWeatherInsights({
  current,
  hourly,
  daily,
  aqi,
  alerts
}: SmartWeatherInsightsProps) {
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const insights = generateSmartInsights(current, hourly, daily, aqi);

  const categories = [
    { id: 'all', label: 'All Advice' },
    { id: 'activity', label: 'Exercise & Outdoor' },
    { id: 'precipitation', label: 'Precipitation' },
    { id: 'temperature', label: 'Temperature/Clothing' },
    { id: 'aqi', label: 'Air Diagnostics' },
  ];

  const filteredInsights = filterCategory === 'all' 
    ? insights 
    : insights.filter(ins => ins.category === filterCategory);

  const getInsightIcon = (category: string) => {
    switch (category) {
      case 'precipitation':
        return <Umbrella className="w-5 h-5 text-sky-400" />;
      case 'uv':
        return <Sun className="w-5 h-5 text-amber-400 animate-pulse" />;
      case 'aqi':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      case 'activity':
        return <Activity className="w-5 h-5 text-emerald-400" />;
      case 'wind':
        return <Wind className="w-5 h-5 text-teal-400" />;
      case 'temperature':
        return <Thermometer className="w-5 h-5 text-orange-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl hover:scale-[1.01] transition-all duration-300">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-sans font-semibold text-xs uppercase tracking-wider text-purple-400 select-none">
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          <span>AI-Powered Weather Intelligence</span>
        </div>
      </div>

      {/* Severe Alerts Section */}
      {alerts.length > 0 && (
        <div className="flex flex-col gap-2 mb-1.5 animate-bounce-slow">
          {alerts.map((alert, index) => (
            <div 
              key={`alert-${index}`}
              className="flex items-start gap-3.5 p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-left select-none shadow-lg"
            >
              <AlertOctagon className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-black text-red-400 uppercase tracking-wide">
                    {alert.event}
                  </span>
                  <span className="text-[9px] font-mono font-bold bg-red-500/25 border border-red-500/20 text-red-100 rounded px-1.5 py-0.5">
                    Active Severe Warning
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-xs text-red-100/90 leading-relaxed font-medium">
                  {alert.description}
                </p>
                <div className="mt-2 text-[10px] font-mono text-red-400">
                  Issued by: {alert.sender}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Category Tabs bar */}
      <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-none select-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
              filterCategory === cat.id
                ? 'bg-purple-600 text-white font-extrabold shadow-md'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Insights advice stack */}
      <div className="flex flex-col gap-2.5">
        {filteredInsights.map((insight, index) => {
          
          let cardStyle = 'border-white/5 bg-white/5 text-gray-200';
          let alertIndicator = <Info className="w-4 h-4 text-sky-400" />;
          
          if (insight.type === 'danger') {
            cardStyle = 'border-red-500/20 bg-red-500/5 text-red-100';
            alertIndicator = <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />;
          } else if (insight.type === 'warning') {
            cardStyle = 'border-amber-500/20 bg-amber-500/5 text-amber-100';
            alertIndicator = <AlertOctagon className="w-4 h-4 text-amber-400" />;
          } else if (insight.type === 'success') {
            cardStyle = 'border-emerald-500/20 bg-emerald-500/5 text-emerald-100';
            alertIndicator = <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
          }

          return (
            <div
              key={`insight-${index}`}
              className={`flex gap-3 px-4 py-3.5 rounded-xl border ${cardStyle} text-left transition-all hover:bg-white/10 select-none group`}
            >
              <div className="p-2 bg-black/25 rounded-lg flex-shrink-0 h-fit">
                {getInsightIcon(insight.category)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-sm tracking-tight text-white group-hover:text-purple-300 transition-colors">
                    {insight.title}
                  </span>
                  {alertIndicator}
                </div>
                <p className="mt-1 font-sans text-xs text-gray-300 leading-relaxed">
                  {insight.message}
                </p>
              </div>
            </div>
          );
        })}

        {filteredInsights.length === 0 && (
          <div className="text-center py-8 text-xs text-gray-400 font-sans select-none">
            No specific insights match this filter. Clear is fine!
          </div>
        )}
      </div>

    </div>
  );
}

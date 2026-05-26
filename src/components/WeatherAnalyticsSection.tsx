/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart, 
  Line,
  Cell
} from 'recharts';
import { HourlyForecastItem, DailyForecastItem, TempUnit } from '../types';
import { TrendingUp, Thermometer, Droplets, Wind, ShieldAlert, Check } from 'lucide-react';

interface WeatherAnalyticsSectionProps {
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  unit: TempUnit;
}

type TabType = 'temp' | 'humidity' | 'wind' | 'aqi';

export default function WeatherAnalyticsSection({ hourly, daily, unit }: WeatherAnalyticsSectionProps) {
  const [activeTab, setActiveTab] = useState<TabType>('temp');

  // Convert temps if required
  const convertTemp = (c: number) => {
    if (unit === 'F') return Math.round(c * 1.8 + 32);
    return Math.round(c);
  };

  // Formulate data for chart
  // First 12 entries representing ~36 hours is ideal for scannable high fidelity graphs
  const chartData = hourly.slice(0, 12).map((item) => ({
    name: item.time,
    temp: convertTemp(item.temp),
    feelsLike: convertTemp(item.feelsLike),
    humidity: item.humidity,
    wind: Math.round(item.windSpeed * (unit === 'F' ? 2.237 : 3.6)), // mph or km/h
    uv: item.uvIndex ?? 2,
    condition: item.condition
  }));

  // Render nice custom tooltips fitting glassmorphism theme
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-white/10 bg-slate-950/90 backdrop-blur-xl p-3 shadow-2xl text-xs font-sans">
          <p className="font-semibold text-white tracking-wide border-b border-white/5 pb-1.5 font-mono mb-2">Hour: {label}</p>
          <div className="flex flex-col gap-1 text-[11px] text-gray-300">
            {payload.map((pld: any, i: number) => (
              <div key={i} className="flex justify-between items-center gap-4">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pld.color }} />
                  {pld.name}:
                </span>
                <span className="font-bold text-gray-100 font-mono">{pld.value}{activeTab === 'temp' ? '°' : activeTab === 'humidity' ? '%' : activeTab === 'wind' ? (unit === 'F' ? ' mph' : ' km/h') : ''}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-4 w-full rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl hover:scale-[1.01] transition-all duration-300">
      
      {/* Header tab controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div className="flex items-center gap-1.5 font-sans font-semibold text-xs uppercase tracking-wider text-amber-400 select-none">
          <TrendingUp className="w-4 h-4 text-amber-400" />
          <span>Weather Analytics Engine</span>
        </div>

        {/* Chart View selector buttons */}
        <div className="flex flex-wrap gap-1 p-0.5 rounded-xl bg-black/30 w-fit">
          <button
            onClick={() => setActiveTab('temp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'temp' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>Temp</span>
          </button>
          
          <button
            onClick={() => setActiveTab('humidity')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'humidity' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Humidity</span>
          </button>

          <button
            onClick={() => setActiveTab('wind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'wind' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind</span>
          </button>

          <button
            onClick={() => setActiveTab('aqi')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'aqi' 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>UV Index</span>
          </button>
        </div>
      </div>

      {/* Main charts panel */}
      <div className="w-full h-[240px] mt-3">
        <ResponsiveContainer width="100%" height="100%">
          
          {/* Temperature Chart: Area with elegant glow gradient */}
          {activeTab === 'temp' ? (
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorFeels" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#3b82f630', strokeWidth: 1.5 }} />
              <Area type="monotone" dataKey="temp" name="Temperature" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTemp)" />
              <Area type="monotone" dataKey="feelsLike" name="Feels Like" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorFeels)" />
            </AreaChart>
          ) : null}

          {/* Humidity Chart: Bar graphs */}
          {activeTab === 'humidity' ? (
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
              <Bar dataKey="humidity" name="Humidity" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.humidity > 70 ? '#38bdf8' : '#0369a1'} />
                ))}
              </Bar>
            </BarChart>
          ) : null}

          {/* Wind Chart: Line with directional pointers */}
          {activeTab === 'wind' ? (
            <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="wind" name="Wind speed" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 6 }} dot={{ r: 3 }} />
            </LineChart>
          ) : null}

          {/* AQI UV Chart: Column visualizer */}
          {activeTab === 'aqi' ? (
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '10px', fontFamily: 'monospace' }} domain={[0, 10]} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
              <Bar dataKey="uv" name="UV index" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => {
                  let fill = '#10b981'; // safe green
                  if (entry.uv >= 8) fill = '#ef4444'; // dangerous red
                  else if (entry.uv >= 6) fill = '#f97316'; // warning orange
                  else if (entry.uv >= 3) fill = '#eab308'; // moderate yellow
                  return <Cell key={`cell-${index}`} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          ) : null}

        </ResponsiveContainer>
      </div>

    </div>
  );
}

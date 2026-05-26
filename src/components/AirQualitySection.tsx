/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AirQualityData } from '../types';
import { ShieldAlert, Info, Percent, AlertTriangle } from 'lucide-react';

interface AirQualitySectionProps {
  aqiData: AirQualityData | null;
}

export default function AirQualitySection({ aqiData }: AirQualitySectionProps) {
  if (!aqiData) {
    return (
      <div className="rounded-2xl border border-white/10 bg-slate-900/35 backdrop-blur-md p-6 text-center text-gray-400 font-sans">
        Air pollution diagnostics currently unavailable.
      </div>
    );
  }

  const { aqi, pm2_5, pm10, co, no2, o3, so2 } = aqiData;

  // AQI Level definitions based on OpenWeather guidelines (1 = Good, 5 = Very Poor)
  const aqiLevels = [
    { label: 'Good', description: 'Air quality is satisfactory, air pollution poses little or no risk.', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/35', progress: 'w-[20%] bg-emerald-500' },
    { label: 'Fair', description: 'Air conditions are acceptable, but there may be minor concerns for very sensitive individuals.', color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/35', progress: 'w-[40%] bg-green-400' },
    { label: 'Moderate', description: 'Healthy individuals may experience minor throat tickle. Sensitive groups should wear masks.', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/35', progress: 'w-[60%] bg-amber-400' },
    { label: 'Poor', description: 'Air quality may cause general discomfort or respirative irritation; outdoor exercise discouraged.', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/35', progress: 'w-[80%] bg-orange-400' },
    { label: 'Very Poor', description: 'Severe health warnings. Everyone may experience health issues. Limit all physical ventilation outside.', color: 'text-rose-500', bg: 'bg-rose-500/15', border: 'border-rose-500/40', progress: 'w-full bg-rose-500' },
  ];

  const currentLevel = aqiLevels[Math.min(4, Math.max(0, aqi - 1))];

  // Component pollutant thresholds helpers (µg/m³)
  const pollutants = [
    { key: 'PM2.5', value: pm2_5, unit: 'µg/m³', maxLimit: 25, label: 'Fine particles', desc: 'Can enter deep respiratory system and bloodstream.' },
    { key: 'PM10', value: pm10, unit: 'µg/m³', maxLimit: 50, label: 'Coarse dust', desc: 'Soot, dust, and pollen. Can irritate airways.' },
    { key: 'CO', value: co / 1000, unit: 'mg/m³', maxLimit: 10, label: 'Carbon Monoxide', desc: 'Odorless gas reducing blood oxygen flow.' },
    { key: 'NO2', value: no2, unit: 'µg/m³', maxLimit: 40, label: 'Nitrogen Dioxide', desc: 'Common vehicle emission producing ozone.' },
    { key: 'O3', value: o3, unit: 'µg/m³', maxLimit: 100, label: 'Ground Ozone', desc: 'Smog ingredient causing coughs and chest soreness.' },
    { key: 'SO2', value: so2, unit: 'µg/m³', maxLimit: 20, label: 'Sulfur Dioxide', desc: 'Sulfur compound produced by coal or oil fuel burning.' }
  ];

  return (
    <div className="flex flex-col gap-4 w-full rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl hover:scale-[1.01] transition-all duration-300">
      
      {/* Title */}
      <div className="flex items-center gap-1.5 font-sans font-semibold text-xs uppercase tracking-wider text-rose-400 select-none">
        <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
        <span>Air Pollution diagnostics</span>
      </div>

      {/* Main AQI Glass Panel */}
      <div className={`p-4 rounded-xl border ${currentLevel.bg} ${currentLevel.border} transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none`}>
        <div className="max-w-md">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-gray-300">AQI Category:</span>
            <span className={`text-base font-extrabold tracking-wide ${currentLevel.color} uppercase`}>
              {currentLevel.label} ({aqi}/5)
            </span>
          </div>
          <p className="mt-1.5 font-sans text-xs text-gray-300 leading-relaxed">
            {currentLevel.description}
          </p>
        </div>

        {/* Linear progress metric visual */}
        <div className="w-full sm:w-44 flex-shrink-0 flex flex-col gap-1.5">
          <div className="flex justify-between text-[11px] text-gray-400 font-mono">
            <span>Good (1)</span>
            <span>Poor (5)</span>
          </div>
          <div className="h-2 w-full bg-black/45 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ${currentLevel.progress}`} />
          </div>
        </div>
      </div>

      {/* Pollutants details bento grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {pollutants.map((p) => {
          const ratio = p.value / p.maxLimit;
          const isUnsafe = ratio > 1;
          const formattedRatio = Math.round(ratio * 100);

          return (
            <div 
              key={p.key} 
              className="group p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors flex flex-col justify-between font-sans relative overflow-hidden"
              title={`${p.label}: ${p.desc}`}
            >
              
              {/* Pollutant Name */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-100 font-mono tracking-tight">{p.key}</span>
                {isUnsafe ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                ) : (
                  <Info className="w-3.5 h-3.5 text-gray-500 group-hover:text-blue-400 transition-colors" />
                )}
              </div>

              {/* Read value */}
              <div className="mt-2.5">
                <span className="text-lg font-black text-white font-mono leading-none">
                  {p.value.toFixed(1)}
                </span>
                <span className="text-[10px] text-gray-400 ml-1 font-mono">{p.unit}</span>
              </div>

              {/* Progress Index relative to WHO guideline */}
              <div className="mt-2.5">
                <div className="flex justify-between text-[9px] text-gray-400 font-mono mb-1">
                  <span>Exposure:</span>
                  <span className={isUnsafe ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {formattedRatio}% of WHO
                  </span>
                </div>
                <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ${
                      isUnsafe ? 'bg-rose-500' : ratio > 0.6 ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, formattedRatio)}%` }}
                  />
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

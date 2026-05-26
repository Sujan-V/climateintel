/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FavoriteCity, AppSettings, TempUnit, AppTheme } from '../types';
import { 
  Settings, 
  X, 
  Trash2, 
  Languages, 
  Star, 
  ExternalLink, 
  Moon, 
  Sun, 
  Sparkles, 
  Key, 
  Info, 
  TrendingUp 
} from 'lucide-react';

interface SettingsFavoritesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  favorites: FavoriteCity[];
  onRemoveFavorite: (id: string) => void;
  onSelectCity: (city: { name: string; lat: number; lon: number; country: string }) => void;
  isSimulated: boolean;
}

export default function SettingsFavoritesPanel({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  favorites,
  onRemoveFavorite,
  onSelectCity,
  isSimulated
}: SettingsFavoritesPanelProps) {
  if (!isOpen) return null;

  const handleUnitToggle = (unit: TempUnit) => {
    onUpdateSettings({ ...settings, unit });
  };

  const handleThemeChange = (theme: AppTheme) => {
    onUpdateSettings({ ...settings, theme });
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateSettings({ ...settings, language: e.target.value });
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm transition-all duration-300 animate-fade-in select-none">
      
      {/* Background close click */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Main Drawer side panel */}
      <div className="relative w-full max-w-sm h-full border-l border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl p-6 flex flex-col justify-between z-10 transition-transform animate-slide-in-right overflow-y-auto">
        
        <div className="flex flex-col gap-6">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-400 animate-spin-slow" />
              <h2 className="text-base font-extrabold text-white tracking-tight">
                Dashboard Control Center
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 1. Unit Selection Settings */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold block">
              Temperature Unit
            </span>
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-black/40 border border-white/5">
              <button
                onClick={() => handleUnitToggle('C')}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  settings.unit === 'C'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Metric (°C, km/h)
              </button>
              <button
                onClick={() => handleUnitToggle('F')}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  settings.unit === 'F'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Imperial (°F, mph)
              </button>
            </div>
          </div>

          {/* 2. Theme Selection */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold block">
              Display Mode / Theme
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/5">
              
              <button
                onClick={() => handleThemeChange('dark')}
                className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer gap-1 ${
                  settings.theme === 'dark' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
                }`}
                title="Cinema Slate Dark Theme"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>

              <button
                onClick={() => handleThemeChange('light')}
                className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer gap-1 ${
                  settings.theme === 'light' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
                }`}
                title="Apple-style Light Theme"
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>

              <button
                onClick={() => handleThemeChange('dynamic')}
                className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer gap-1 ${
                  settings.theme === 'dynamic' ? 'bg-blue-600 text-white shadow animate-pulse' : 'text-gray-400 hover:text-gray-200'
                }`}
                title="Climatic Dynamic Adaptive Backdrops"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Dynamic</span>
              </button>

            </div>
          </div>

          {/* 3. Language Selector */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold flex items-center gap-1">
              <Languages className="w-3.5 h-3.5 text-blue-400" /> Localized Language
            </span>
            <select
              value={settings.language}
              onChange={handleLanguageChange}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-950 text-white text-xs">
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Saved Favorites Manager */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Saved Locations ({favorites.length})
            </span>
            <div className="flex flex-col gap-1.5 max-h-[170px] overflow-y-auto pr-1">
              {favorites.map((city) => (
                <div
                  key={city.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors group cursor-pointer"
                  onClick={() => {
                    onSelectCity({ name: city.name, lat: city.coords.lat, lon: city.coords.lon, country: city.country });
                    onClose();
                  }}
                >
                  <span className="text-xs font-semibold text-gray-200 group-hover:text-blue-400 truncate pr-2">
                    {city.name}, <span className="uppercase font-mono text-[10px] text-gray-400">{city.country}</span>
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(city.id);
                    }}
                    className="p-1 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg cursor-pointer transition-colors"
                    title="Delete Saved Favorite"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {favorites.length === 0 && (
                <div className="text-center py-6 text-[11px] text-gray-400 font-sans italic">
                  No favorited cities saved yet. Tap the star icon on active searches.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* 5. Secrets Box / API Key guide */}
        <div className="mt-8 border-t border-white/10 pt-4">
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3.5 text-left font-sans text-xs">
            <div className="font-bold text-blue-400 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wide">
              <Key className="w-3.5 h-3.5" /> Connect Live Radar data
            </div>
            <p className="text-gray-300 leading-relaxed text-[11px]">
              {isSimulated 
                ? "The dashboard is presently showing high-fidelity climatic simulation. To unlock global real-time satellite data feed:" 
                : "Live satellite stream is online! To update your default token setup:"}
            </p>
            <ol className="list-decimal pl-4 mt-2 text-[10px] text-gray-400 flex flex-col gap-1">
              <li>Open **Secrets** in your AI Studio editor panel.</li>
              <li>Add key: **VITE_OPENWEATHER_API_KEY**.</li>
              <li>Provide your OpenWeather token credential.</li>
            </ol>
            <a 
              href="https://openweathermap.org/api"
              target="_blank" 
              rel="noreferrer"
              className="mt-3.5 inline-flex items-center gap-1 font-bold text-blue-400 text-[10px] hover:underline"
            >
              Get Free OpenWeather API Token
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>

      </div>

      {/* Keyframe additions injection */}
      <style>{`
        @keyframes scaleIn {
          0% { opacity: 0; transform: scale(0.97); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes slideInRight {
          0% { transform: translateX(100%); }
          100% { transform: translateX(0); }
        }
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
      `}</style>

    </div>
  );
}

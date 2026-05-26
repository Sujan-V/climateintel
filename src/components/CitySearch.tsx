/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { getCoordsForCity } from '../services/weatherApi';
import { Search, Mic, MicOff, MapPin, Star, History, X, Loader2 } from 'lucide-react';

interface CitySearchProps {
  onSelectCity: (city: { name: string; lat: number; lon: number; country: string }) => void;
  favorites: { name: string; lat: number; lon: number; country: string }[];
  onToggleFavorite: (city: { name: string; lat: number; lon: number; country: string }) => void;
  isFavorite: (lat: number, lon: number) => boolean;
  onGetCurrentLocation: () => void;
  isLoadingLocation: boolean;
}

export default function CitySearch({
  onSelectCity,
  favorites,
  onToggleFavorite,
  isFavorite,
  onGetCurrentLocation,
  isLoadingLocation
}: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<{ name: string; country: string; state?: string; lat: number; lon: number }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches, setRecentSearches] = useState<{ name: string; country: string; lat: number; lon: number }[]>([]);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const recents = localStorage.getItem('weather_recent_searches');
    if (recents) {
      try {
        setRecentSearches(JSON.parse(recents));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Handle dropdown outside clicks
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Debounced Suggestion Loader
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await getCoordsForCity(query);
        setSuggestions(results);
      } catch (err) {
        console.error('Failed to geocode query', err);
      } finally {
        setIsSearching(false);
      }
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Voice Speech Recognition setup
  const handleVoiceSearch = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please try Chrome, Edge, or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsVoiceRecording(true);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setQuery(speechToText);
      setShowDropdown(true);
    };

    recognition.onend = () => {
      setIsVoiceRecording(false);
    };

    recognition.onerror = (e: any) => {
      console.error('Speech recognition error', e);
      setIsVoiceRecording(false);
    };

    if (isVoiceRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const selectCityHandler = (city: { name: string; lat: number; lon: number; country: string }) => {
    onSelectCity(city);
    setQuery('');
    setShowDropdown(false);

    // Save to recents without duplication
    const updatedRecents = [
      city,
      ...recentSearches.filter(r => !(r.lat === city.lat && r.lon === city.lon))
    ].slice(0, 5); // Max 5 items
    
    setRecentSearches(updatedRecents);
    localStorage.setItem('weather_recent_searches', JSON.stringify(updatedRecents));
  };

  const removeRecent = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const updated = recentSearches.filter((_, i) => i !== index);
    setRecentSearches(updated);
    localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
  };

  return (
    <div ref={dropdownRef} className="relative w-full z-40">
      
      {/* Search Input Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 group">
          <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-400 transition-colors">
            {isSearching ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </div>
          <input
            type="text"
            placeholder="Search matching cities globally..."
            value={query}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            className="w-full pl-11 pr-10 py-3.5 rounded-[24px] bg-white/5 focus:bg-slate-900/60 border border-white/10 focus:border-blue-500/50 backdrop-blur-xl outline-none text-white text-sm font-sans placeholder-gray-400 transition-all shadow-xl"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Voice Recognition Trigger */}
        <button
          onClick={handleVoiceSearch}
          className={`relative p-3.5 rounded-[24px] border backdrop-blur-xl transition-all cursor-pointer ${
            isVoiceRecording
              ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse'
              : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white hover:border-white/20'
          }`}
          title="Voice Search"
        >
          {isVoiceRecording ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          {isVoiceRecording && (
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          )}
        </button>

        {/* Current Location Trigger */}
        <button
          onClick={onGetCurrentLocation}
          disabled={isLoadingLocation}
          className="p-3.5 rounded-[24px] bg-blue-600 hover:bg-blue-500 hover:scale-[1.03] text-white border border-blue-500/20 shadow-xl shadow-blue-500/5 transition-all text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          title="Detect Location"
        >
          {isLoadingLocation ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <MapPin className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Autocomplete and History suggestions drop-down */}
      {showDropdown && (
        <div className="absolute w-full mt-2 rounded-[24px] border border-white/10 bg-slate-950/95 backdrop-blur-2xl shadow-2xl p-2.5 overflow-hidden slide-in-top">
          
          {/* Autocompletesuggestions */}
          {suggestions.length > 0 && (
            <div className="mb-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-blue-400/80 px-2.5 mb-1.5 font-semibold">
                Suggestions MATCHES
              </div>
              <div className="flex flex-col gap-0.5">
                {suggestions.map((item, index) => {
                  const fav = isFavorite(item.lat, item.lon);
                  return (
                    <div
                      key={`${item.lat}-${item.lon}-${index}`}
                      onClick={() => selectCityHandler({ name: item.name, lat: item.lat, lon: item.lon, country: item.country })}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/5 text-left cursor-pointer transition-colors group"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-gray-500 group-hover:text-blue-400" />
                        <div className="truncate">
                          <span className="text-sm font-semibold text-white group-hover:text-blue-400 select-none">
                            {item.name}
                          </span>
                          {item.state && (
                            <span className="text-xs text-gray-400 ml-1.5 select-none">{item.state},</span>
                          )}
                          <span className="text-xs text-gray-400 ml-1 select-none font-mono uppercase bg-white/5 py-0.5 px-1 rounded">
                            {item.country}
                          </span>
                        </div>
                      </div>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite({ name: item.name, lat: item.lat, lon: item.lon, country: item.country });
                        }}
                        className="p-1 px-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-amber-400 transition-colors cursor-pointer"
                        title={fav ? 'Remove from Favorites' : 'Add to Favorites'}
                      >
                        <Star className={`w-4 h-4 ${fav ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty suggestions & query present state */}
          {query.trim().length >= 2 && suggestions.length === 0 && !isSearching && (
            <div className="text-xs text-center text-gray-400 py-4 font-sans select-none">
              No regions matched "{query}". Check spelling.
            </div>
          )}

          {/* Recent Searches */}
          {recentSearches.length > 0 && query.trim().length < 2 && (
            <div className="mb-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-sky-400/80 px-2.5 mb-1.5 font-semibold flex items-center gap-1">
                <History className="w-3 h-3" /> Recent Searches
              </div>
              <div className="flex flex-col gap-0.5">
                {recentSearches.map((city, index) => (
                  <div
                    key={`recent-${city.lat}-${city.lon}-${index}`}
                    onClick={() => selectCityHandler(city)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-2 text-sm text-gray-300 group-hover:text-white">
                      <History className="w-3.5 h-3.5 text-gray-500" />
                      <span className="font-medium">{city.name}</span>
                      <span className="text-xs text-gray-500 font-mono uppercase">{city.country}</span>
                    </div>
                    <button
                      onClick={(e) => removeRecent(e, index)}
                      className="p-1 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Saved Favorites shortcuts in suggestions frame */}
          {favorites.length > 0 && query.trim().length < 2 && (
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400/80 px-2.5 mb-1.5 font-semibold flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> Favorited Cities
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {favorites.map((city, index) => (
                  <div
                    key={`fav-short-${city.lat}-${city.lon}-${index}`}
                    onClick={() => selectCityHandler(city)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors text-xs text-gray-200 hover:text-white font-medium"
                  >
                    <span className="truncate pr-1 select-none">{city.name}, {city.country}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400 flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick instructions when search empty */}
          {query.trim().length < 2 && recentSearches.length === 0 && favorites.length === 0 && (
            <div className="text-xs text-center text-gray-400 py-6 px-4 font-sans leading-relaxed select-none">
              Type 2 or more letters to search, use voice speech mic, or locate with your browser GPS pin!
            </div>
          )}
        </div>
      )}
    </div>
  );
}

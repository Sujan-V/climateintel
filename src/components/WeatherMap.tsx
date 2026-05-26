/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { isApiKeyValid } from '../services/weatherApi';
import { Thermometer, Wind, Cloud, CloudRain, ShieldCheck, MapPin } from 'lucide-react';

interface WeatherMapProps {
  lat: number;
  lon: number;
  cityName: string;
  simulated: boolean;
  theme: 'light' | 'dark';
}

type MapLayerType = 'temp' | 'wind' | 'clouds' | 'rain';

export default function WeatherMap({ lat, lon, cityName, simulated, theme }: WeatherMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const weatherOverlayRef = useRef<L.TileLayer | null>(null);
  const circleGroupRef = useRef<L.LayerGroup | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  
  const [activeLayer, setActiveLayer] = useState<MapLayerType>('temp');
  const [mapSimulated, setMapSimulated] = useState<boolean>(simulated || !isApiKeyValid());

  // Update simulation state based on props
  useEffect(() => {
    setMapSimulated(simulated || !isApiKeyValid());
  }, [simulated]);

  // Recenter and re-marker when lat changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([lat, lon], 10);
      
      // Update marker position
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lon]);
        markerRef.current.bindPopup(`<b>${cityName}</b><br/>Current Selection`).openPopup();
      } else {
        // Redraw marker
        const pinIcon = L.divIcon({
          html: `<div class="relative flex items-center justify-center">
            <span class="animate-ping absolute inline-flex h-6 w-6 rounded-full bg-blue-400 opacity-75"></span>
            <div class="relative bg-blue-600 border-2 border-white rounded-full p-2 text-white shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
          </div>`,
          className: 'custom-pin-icon',
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });
        
        markerRef.current = L.marker([lat, lon], { icon: pinIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<b>${cityName}</b><br/>Current Selection`)
          .openPopup();
      }

      // Generate simulated radar circles if in simulated mode
      if (mapSimulated && mapInstanceRef.current) {
        drawSimulatedRadar(lat, lon);
      }
    }
  }, [lat, lon, cityName, mapSimulated]);

  // Handle active weather layer change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // 1. Remove existing layer if any
    if (weatherOverlayRef.current) {
      mapInstanceRef.current.removeLayer(weatherOverlayRef.current);
      weatherOverlayRef.current = null;
    }

    // 2. Clear simulated radar patterns
    if (circleGroupRef.current) {
      circleGroupRef.current.clearLayers();
    }

    // A. Put REAL layer if config is live
    if (!mapSimulated) {
      const isKeyOk = isApiKeyValid();
      const apiKey = (import.meta as any).env.VITE_OPENWEATHER_API_KEY || '';
      if (isKeyOk) {
        let opwLayerCode = 'temp_new';
        if (activeLayer === 'wind') opwLayerCode = 'wind_new';
        else if (activeLayer === 'clouds') opwLayerCode = 'clouds_new';
        else if (activeLayer === 'rain') opwLayerCode = 'precipitation_new';

        const tileUrl = `https://tile.openweathermap.org/map/${opwLayerCode}/{z}/{x}/{y}.png?appid=${apiKey}`;
        weatherOverlayRef.current = L.tileLayer(tileUrl, {
          maxZoom: 18,
          opacity: 0.65,
          attribution: 'Weather &copy; OpenWeatherMap',
        });
        
        weatherOverlayRef.current.addTo(mapInstanceRef.current);
      }
    } else {
      // B. Simulate radar if map index is simulated
      drawSimulatedRadar(lat, lon);
    }

  }, [activeLayer, mapSimulated]);

  // Draw simulated radar echoes using standard vector circles
  const drawSimulatedRadar = (centerLat: number, centerLon: number) => {
    if (!mapInstanceRef.current || !circleGroupRef.current) return;
    
    // Clear old
    circleGroupRef.current.clearLayers();

    // Map styles depending on selection
    let color = '#3b82f6'; // temp blue
    let fillOpacity = 0.15;
    
    if (activeLayer === 'temp') {
      // Hot and cold thermal bands
      color = '#e11d48'; // red
      const coldCircle = L.circle([centerLat + 0.15, centerLon - 0.2], {
        radius: 12000,
        color: '#2563eb',
        fillColor: '#60a5fa',
        fillOpacity: 0.2,
        weight: 1,
        dashArray: '5, 5'
      }).addTo(circleGroupRef.current);

      const hotCircle = L.circle([centerLat - 0.1, centerLon + 0.15], {
        radius: 15400,
        color: '#dc2626',
        fillColor: '#f87171',
        fillOpacity: 0.25,
        weight: 1,
        dashArray: '5, 5'
      }).addTo(circleGroupRef.current);
      
    } else if (activeLayer === 'rain') {
      // Sweeping rain clouds
      color = '#0284c7';
      const rainCell1 = L.circle([centerLat + 0.05, centerLon + 0.05], {
        radius: 22000,
        color: '#0284c7',
        fillColor: '#38bdf8',
        fillOpacity: 0.3,
        weight: 1
      }).addTo(circleGroupRef.current);

      const rainCell2 = L.circle([centerLat - 0.18, centerLon - 0.1], {
        radius: 9000,
        color: '#0369a1',
        fillColor: '#0ea5e9',
        fillOpacity: 0.4,
        weight: 1
      }).addTo(circleGroupRef.current);

    } else if (activeLayer === 'wind') {
      // Wind streamline fields
      color = '#10b981';
      for (let i = 1; i <= 3; i++) {
        const offset = i * 0.12;
        L.circle([centerLat + offset, centerLon - offset], {
          radius: 8000,
          color: '#10b981',
          fillColor: '#34d399',
          fillOpacity: 0.15,
          weight: 1,
          dashArray: '3, 6'
        }).addTo(circleGroupRef.current);
      }
    } else {
      // Clouds
      color = '#d1d5db';
      const cloud1 = L.circle([centerLat - 0.15, centerLon + 0.25], {
        radius: 35000,
        color: '#ffffff',
        fillColor: '#f3f4f6',
        fillOpacity: 0.25,
        weight: 1
      }).addTo(circleGroupRef.current);
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize leaflet map
    const map = L.map(containerRef.current, {
      center: [lat, lon],
      zoom: 10,
      zoomControl: false, // Custom placed controls
      layers: []
    });
    
    mapInstanceRef.current = map;

    // Add zoom buttons on custom location
    L.control.zoom({
      position: 'topright'
    }).addTo(map);

    // Standard high contrast styling for dark map tiles
    const baseMapUrl = theme === 'dark' 
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

    const baseTile = L.tileLayer(baseMapUrl, {
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    // Create a group for simulated vectors
    circleGroupRef.current = L.layerGroup().addTo(map);

    // Add marker
    const pinIcon = L.divIcon({
      html: `<div class="relative flex items-center justify-center">
        <span class="animate-ping absolute inline-flex h-6 w-6 rounded-full bg-blue-400 opacity-75"></span>
        <div class="relative bg-blue-600 border-2 border-white rounded-full p-2 text-white shadow-xl">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
      </div>`,
      className: 'custom-pin-icon',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    markerRef.current = L.marker([lat, lon], { icon: pinIcon })
      .addTo(map)
      .bindPopup(`<b>${cityName}</b><br/>Current Selection`)
      .openPopup();

    // Force map update after load to prevent broken dimensions
    setTimeout(() => {
      map.invalidateSize();
    }, 400);

    // Initial overlays
    if (mapSimulated) {
      drawSimulatedRadar(lat, lon);
    } else {
      const isKeyOk = isApiKeyValid();
      const apiKey = (import.meta as any).env.VITE_OPENWEATHER_API_KEY || '';
      if (isKeyOk) {
        let opwLayerCode = 'temp_new';
        if (activeLayer === 'wind') opwLayerCode = 'wind_new';
        else if (activeLayer === 'clouds') opwLayerCode = 'clouds_new';
        else if (activeLayer === 'rain') opwLayerCode = 'precipitation_new';

        const tileUrl = `https://tile.openweathermap.org/map/${opwLayerCode}/{z}/{x}/{y}.png?appid=${apiKey}`;
        weatherOverlayRef.current = L.tileLayer(tileUrl, {
          maxZoom: 18,
          opacity: 0.65,
          attribution: 'Weather &copy; OpenWeatherMap',
        });
        weatherOverlayRef.current.addTo(map);
      }
    }

    return () => {
      // Cleanup leaflet Map instance safely
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markerRef.current = null;
      weatherOverlayRef.current = null;
      circleGroupRef.current = null;
    };
  }, [theme]); // Reinit entirely when base map light/dark styles pivot

  const handleLayerSelect = (layer: MapLayerType) => {
    setActiveLayer(layer);
  };

  const layersList = [
    { id: 'temp', label: 'Temperature', icon: Thermometer, color: 'hover:text-red-400 active:bg-red-500/15' },
    { id: 'rain', label: 'Rain Radar', icon: CloudRain, color: 'hover:text-sky-400 active:bg-sky-500/15' },
    { id: 'wind', label: 'Wind Field', icon: Wind, color: 'hover:text-emerald-400 active:bg-emerald-500/15' },
    { id: 'clouds', label: 'Cloud Deck', icon: Cloud, color: 'hover:text-gray-400 active:bg-gray-500/15' },
  ] as const;

  return (
    <div className="relative flex flex-col w-full overflow-hidden rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl hover:scale-[1.01] transition-all duration-300">
      
      {/* Header bar controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-black/25 z-[1000]">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <h3 className="font-sans font-medium text-sm text-gray-200 truncate pr-2">
            Weather Intel: <span className="text-white font-semibold">{cityName}</span>
          </h3>
          {mapSimulated && (
            <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-mono font-medium text-amber-400">
              Simulation Radar
            </span>
          )}
          {!mapSimulated && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono font-medium text-emerald-400">
              Live Radar
            </span>
          )}
        </div>

        {/* Map Layers Selector */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40">
          {layersList.map((layer) => {
            const Icon = layer.icon;
            const isSelected = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                onClick={() => handleLayerSelect(layer.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium tracking-tight transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-blue-600 font-semibold text-white shadow' 
                    : 'text-gray-400 hover:bg-white/5'
                }`}
                title={layer.label}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{layer.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Map canvas container */}
      <div 
        ref={containerRef} 
        id="weather-map-leaflet" 
        className="w-full h-[320px] md:h-[400px] z-10" 
      />

      {/* Overlay guide information bar */}
      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md border border-white/10 p-2.5 rounded-xl z-[1000] text-[11px] text-gray-300 max-w-[240px]">
        <div className="font-sans font-semibold text-white flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Intel Legend
        </div>
        <p className="mt-1 font-sans text-gray-400 leading-snug">
          {activeLayer === 'temp' && 'Thermal band isotherms: Red indicates hot zones, blue indicates cool thermal breezes.'}
          {activeLayer === 'rain' && 'Precipitation reflectivity echo index: Shows dense rain zones with moving fluid waves.'}
          {activeLayer === 'wind' && 'Wind velocity vector grid: Radial flow streamlines pointing to vector gust targets.'}
          {activeLayer === 'clouds' && 'Solar cloud deck layers: Translucent indicators representing atmospheric overcast percentage.'}
        </p>

        {mapSimulated && (
          <div className="mt-2 text-[10px] text-amber-400/80 italic font-sans">
            * Setup VITE_OPENWEATHER_API_KEY in the secrets pane to access satellite-sourced raw feeds.
          </div>
        )}
      </div>

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';

interface WeatherEffectsProps {
  condition: string;
}

export default function WeatherEffects({ condition }: WeatherEffectsProps) {
  const [particles, setParticles] = useState<{ id: number; left: string; delay: string; duration: string; size: string }[]>([]);

  // Parse condition
  const cond = (condition || '').toLowerCase();
  const isRain = cond.includes('rain') || cond.includes('drizzle') || cond.includes('shower');
  const isSnow = cond.includes('snow') || cond.includes('ice') || cond.includes('hail');
  const isThunder = cond.includes('thunder') || cond.includes('storm');
  const isCloudy = cond.includes('cloud') || cond.includes('overcast');
  const isMisty = cond.includes('mist') || cond.includes('fog') || cond.includes('haze') || cond.includes('smoke');
  const isClear = cond.includes('clear') || cond.includes('sun');

  useEffect(() => {
    // Generate particle positions on load
    const count = isRain ? 40 : isSnow ? 30 : isThunder ? 25 : 8;
    const items = [];
    for (let i = 0; i < count; i++) {
      items.push({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 5}s`,
        duration: isRain 
          ? `${1 + Math.random() * 1.5}s` 
          : isSnow 
          ? `${4 + Math.random() * 6}s` 
          : `${15 + Math.random() * 20}s`, // clouds moving slower
        size: isRain 
          ? `${1 + Math.random() * 2}px` 
          : isSnow 
          ? `${3 + Math.random() * 5}px` 
          : `${120 + Math.random() * 150}px` // big clouds
      });
    }
    setParticles(items);
  }, [condition]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      
      {/* 1. Underlying dynamic organic gradient sweep */}
      <div className="absolute inset-0 transition-all duration-1000 ease-in-out">
        {isClear && (
          <div className="absolute inset-0 bg-gradient-to-tr from-sky-400 via-amber-200/40 to-blue-600 opacity-60 dark:opacity-40" />
        )}
        {isRain && (
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-indigo-950/70 to-slate-800 opacity-80" />
        )}
        {isSnow && (
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-900 via-slate-100/10 to-sky-950 opacity-70" />
        )}
        {isThunder && (
          <div className="absolute inset-0 bg-gradient-to-tr from-neutral-950 via-purple-950/40 to-indigo-950 opacity-90 animate-pulse duration-1000" />
        )}
        {isCloudy && !isRain && !isThunder && (
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-800 via-zinc-700/20 to-blue-900/40 opacity-50 dark:opacity-40" />
        )}
        {isMisty && (
          <div className="absolute inset-0 bg-gradient-to-tr from-zinc-800 via-slate-700/10 to-stone-800 opacity-60" />
        )}
      </div>

      {/* 2. Visual Effects Elements */}

      {/* Lightning strikes for thunder */}
      {isThunder && (
        <div className="absolute inset-0 animate-lightning pointer-events-none opacity-0 mix-blend-screen bg-white" />
      )}

      {/* Rain drops falling */}
      {isRain && (
        <div className="absolute inset-0">
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute bg-gradient-to-b from-blue-300 to-transparent rounded-full select-none"
              style={{
                left: p.left,
                top: '-40px',
                width: p.size,
                height: '42px',
                animationDelay: p.delay,
                animationDuration: p.duration,
                animationName: 'fall-rain',
                animationIterationCount: 'infinite',
                animationTimingFunction: 'linear',
                opacity: 0.35
              }}
            />
          ))}
        </div>
      )}

      {/* Snow flakes floating */}
      {isSnow && (
        <div className="absolute inset-0">
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute bg-white rounded-full select-none shadow-sm"
              style={{
                left: p.left,
                top: '-20px',
                width: p.size,
                height: p.size,
                animationDelay: p.delay,
                animationDuration: p.duration,
                animationName: 'fall-snow',
                animationIterationCount: 'infinite',
                animationTimingFunction: 'linear',
                opacity: 0.6
              }}
            />
          ))}
        </div>
      )}

      {/* Drifting organic fog/clouds for cloudy/misty weather */}
      {(isCloudy || isMisty) && (
        <div className="absolute inset-0 opacity-15 overflow-hidden">
          {particles.slice(0, 5).map((p) => (
            <div
              key={p.id}
              className="absolute bg-radial from-white via-white/40 to-transparent rounded-full filter blur-xl select-none"
              style={{
                left: p.left,
                top: `${20 + Math.random() * 40}%`,
                width: p.size,
                height: p.size,
                animationDelay: p.delay,
                animationDuration: p.duration,
                animationName: 'drift-cloud',
                animationIterationCount: 'infinite',
                animationTimingFunction: 'linear',
              }}
            />
          ))}
        </div>
      )}

      {/* Custom Styles for Keyframe Animations */}
      <style>{`
        @keyframes fall-rain {
          0% {
            transform: translateY(0) rotate(15deg);
          }
          100% {
            transform: translateY(110vh) rotate(15deg);
          }
        }
        @keyframes fall-snow {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg);
          }
          50% {
            transform: translateY(50vh) translateX(25px) rotate(180deg);
          }
          100% {
            transform: translateY(110vh) translateX(-10px) rotate(360deg);
          }
        }
        @keyframes drift-cloud {
          0% {
            transform: translateX(-150px);
          }
          100% {
            transform: translateX(110vw);
          }
        }
        @keyframes lightning {
          0%, 94%, 96%, 100% {
            opacity: 0;
          }
          95%, 97% {
            opacity: 0.65;
          }
        }
        .animate-lightning {
          animation: lightning 5.5s infinite;
        }
      `}</style>
    </div>
  );
}

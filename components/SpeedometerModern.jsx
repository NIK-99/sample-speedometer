'use client';

import { useEffect, useState } from 'react';

export default function SpeedometerModern({ speed = 0 }) {
  const [displaySpeed, setDisplaySpeed] = useState(0);

  // Smooth speed transition
  useEffect(() => {
    let animationFrame;
    const smoothTransition = () => {
      setDisplaySpeed(prevSpeed => {
        const diff = speed - prevSpeed;
        const newSpeed = prevSpeed + diff * 0.3;
        return Math.abs(diff) < 0.1 ? speed : newSpeed;
      });
      animationFrame = requestAnimationFrame(smoothTransition);
    };

    animationFrame = requestAnimationFrame(smoothTransition);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [speed]);

  const getCurrentColor = () => {
    if (displaySpeed <= 60) return { primary: '#22c55e', secondary: '#16a34a' };
    if (displaySpeed <= 120) return { primary: '#eab308', secondary: '#ca8a04' };
    return { primary: '#ef4444', secondary: '#dc2626' };
  };

  const colors = getCurrentColor();
  const percentage = Math.min((displaySpeed / 200) * 100, 100);

  // Generate speed bars
  const bars = [];
  for (let i = 0; i < 40; i++) {
    const barPercentage = (i / 40) * 100;
    const isActive = barPercentage <= percentage;
    let barColor = '#1e293b';
    
    if (isActive) {
      if (i < 12) barColor = '#22c55e';
      else if (i < 24) barColor = '#eab308';
      else barColor = '#ef4444';
    }
    
    bars.push({ id: i, color: barColor, isActive });
  }

  return (
    <div className="w-full max-w-lg mx-auto px-2 sm:px-0">
      {/* Main Speed Display */}
      <div className="relative mb-4 sm:mb-6">
        <div className="text-center">
          <div
            className="text-7xl sm:text-8xl lg:text-9xl font-black font-[var(--font-orbitron)] transition-all duration-300 leading-none"
            style={{
              color: colors.primary,
            }}
          >
            {Math.round(displaySpeed)}
          </div>
          <div className="text-lg sm:text-xl text-slate-500 font-[var(--font-orbitron)] mt-2 tracking-widest">
            KM/H
          </div>
        </div>
      </div>

      {/* Vertical Bars */}
      <div className="flex justify-center gap-0.5 sm:gap-1 mb-4 sm:mb-6 h-24 sm:h-32">
        {bars.map((bar) => (
          <div
            key={bar.id}
            className="w-1.5 sm:w-2 rounded-full transition-all duration-300"
            style={{
              backgroundColor: bar.color,
              height: bar.isActive ? '100%' : '20%',
              boxShadow: bar.isActive ? `0 0 10px ${bar.color}` : 'none',
              opacity: bar.isActive ? 1 : 0.3,
            }}
          />
        ))}
      </div>

      {/* Speed Scale */}
      <div className="flex justify-between text-xs font-[var(--font-orbitron)] text-slate-600 mb-3 sm:mb-4 px-1">
        <span>0</span>
        <span>50</span>
        <span>100</span>
        <span>150</span>
        <span>200</span>
      </div>

      {/* Status Indicator */}
      <div className="flex justify-center gap-2 sm:gap-4 lg:gap-6 text-center font-[var(--font-orbitron)] text-xs">
        <div className={`transition-all duration-300 px-2 sm:px-3 py-1 rounded ${displaySpeed <= 60 ? 'bg-green-500/20 text-green-500 font-bold' : 'text-slate-700'}`}>
          SAFE
        </div>
        <div className={`transition-all duration-300 px-2 sm:px-3 py-1 rounded ${displaySpeed > 60 && displaySpeed <= 120 ? 'bg-yellow-500/20 text-yellow-500 font-bold' : 'text-slate-700'}`}>
          CAUTION
        </div>
        <div className={`transition-all duration-300 px-2 sm:px-3 py-1 rounded ${displaySpeed > 120 ? 'bg-red-500/20 text-red-500 font-bold' : 'text-slate-700'}`}>
          DANGER
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 sm:mt-6 h-2 bg-slate-900 rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-300 rounded-full"
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${colors.secondary}, ${colors.primary})`,
            boxShadow: `0 0 15px ${colors.primary}`,
          }}
        />
      </div>
    </div>
  );
}


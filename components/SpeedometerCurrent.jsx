'use client';

import { useEffect, useState, useRef } from 'react';

export default function Speedometer({ speed = 0 }) {
  const [displaySpeed, setDisplaySpeed] = useState(0);
  const canvasRef = useRef(null);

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

  // Draw circular gauge
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 140;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const startAngle = Math.PI * 0.75; // Start at 135 degrees
    const endAngle = Math.PI * 2.25; // End at 405 degrees (270 degrees total)
    const totalAngle = endAngle - startAngle;

    // Draw background arc (dark)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.strokeStyle = '#1e293b'; // slate-800
    ctx.lineWidth = 25;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Draw filled arc based on speed
    const currentAngle = startAngle + (Math.min(displaySpeed, 200) / 200) * totalAngle;

    if (displaySpeed > 0) {
      // Create gradient for the arc
      const gradient = ctx.createLinearGradient(
        centerX - radius, centerY,
        centerX + radius, centerY
      );

      if (displaySpeed <= 60) {
        gradient.addColorStop(0, '#22c55e');
        gradient.addColorStop(1, '#16a34a');
      } else if (displaySpeed <= 120) {
        gradient.addColorStop(0, '#22c55e');
        gradient.addColorStop(0.5, '#eab308');
        gradient.addColorStop(1, '#ca8a04');
      } else {
        gradient.addColorStop(0, '#22c55e');
        gradient.addColorStop(0.3, '#eab308');
        gradient.addColorStop(0.6, '#f97316');
        gradient.addColorStop(1, '#ef4444');
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, currentAngle);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 25;
      ctx.lineCap = 'round';
      ctx.shadowColor = displaySpeed <= 60 ? '#22c55e' : displaySpeed <= 120 ? '#eab308' : '#ef4444';
      ctx.shadowBlur = 15;
      ctx.stroke();

      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }

    // Draw speed markers and numbers
    for (let i = 0; i <= 200; i += 20) {
      const angle = startAngle + (i / 200) * totalAngle;
      const isActive = displaySpeed >= i;

      // Determine color based on speed range
      let color;
      if (i <= 60) color = isActive ? '#22c55e' : '#334155';
      else if (i <= 120) color = isActive ? '#eab308' : '#334155';
      else color = isActive ? '#ef4444' : '#334155';

      // Draw tick marks
      const tickStart = radius - 30;
      const tickEnd = i % 40 === 0 ? radius - 45 : radius - 38;

      ctx.beginPath();
      ctx.moveTo(
        centerX + tickStart * Math.cos(angle),
        centerY + tickStart * Math.sin(angle)
      );
      ctx.lineTo(
        centerX + tickEnd * Math.cos(angle),
        centerY + tickEnd * Math.sin(angle)
      );
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw numbers
      if (i % 40 === 0) {
        const textRadius = radius - 60;
        const textX = centerX + textRadius * Math.cos(angle);
        const textY = centerY + textRadius * Math.sin(angle);

        ctx.font = 'bold 14px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;

        // Add glow to active numbers
        if (isActive) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
        }

        ctx.fillText(i.toString(), textX, textY);

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
    }
  }, [displaySpeed]);

  // Determine current color based on speed
  const getCurrentColor = () => {
    if (displaySpeed <= 60) return '#22c55e';
    if (displaySpeed <= 120) return '#eab308';
    return '#ef4444';
  };

  const currentColor = getCurrentColor();

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="relative">
        {/* Canvas for circular gauge */}
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="mx-auto w-full h-auto max-w-[400px]"
        />

        {/* Center speed display */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center mt-4 sm:mt-6">
          <div
            className="text-5xl sm:text-6xl lg:text-7xl font-bold font-[var(--font-orbitron)] transition-all duration-300"
            style={{
              color: currentColor,
            }}
          >
            {Math.round(displaySpeed)}
          </div>
          <div className="text-base sm:text-lg font-[var(--font-orbitron)] text-slate-500 mt-1">
            KM/H
          </div>
        </div>
      </div>

      {/* Speed Range Labels */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center font-[var(--font-orbitron)] text-xs mt-2">
        <div className={`transition-all duration-300 ${displaySpeed <= 60 ? 'text-green-500 font-bold' : 'text-slate-700'}`}>
          SAFE
        </div>
        <div className={`transition-all duration-300 ${displaySpeed > 60 && displaySpeed <= 120 ? 'text-yellow-500 font-bold' : 'text-slate-700'}`}>
          CAUTION
        </div>
        <div className={`transition-all duration-300 ${displaySpeed > 120 ? 'text-red-500 font-bold' : 'text-slate-700'}`}>
          DANGER
        </div>
      </div>
    </div>
  );
}


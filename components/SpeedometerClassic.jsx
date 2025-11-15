'use client';

import { useEffect, useState, useRef } from 'react';

export default function SpeedometerClassic({ speed = 0 }) {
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

  // Draw classic speedometer with needle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 140;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const startAngle = Math.PI * 0.75;
    const endAngle = Math.PI * 2.25;
    const totalAngle = endAngle - startAngle;

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 10, 0, 2 * Math.PI);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw inner background
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 7, 0, 2 * Math.PI);
    ctx.fillStyle = '#1e293b';
    ctx.fill();

    // Draw colored segments
    const segments = [
      { start: 0, end: 60, color: '#22c55e' },
      { start: 60, end: 120, color: '#eab308' },
      { start: 120, end: 200, color: '#ef4444' }
    ];

    segments.forEach(seg => {
      ctx.beginPath();
      ctx.arc(
        centerX, centerY, radius,
        startAngle + (seg.start / 200) * totalAngle,
        startAngle + (seg.end / 200) * totalAngle
      );
      ctx.strokeStyle = seg.color + '40';
      ctx.lineWidth = 20;
      ctx.stroke();
    });

    // Draw tick marks and numbers
    for (let i = 0; i <= 200; i += 10) {
      const angle = startAngle + (i / 200) * totalAngle;
      const isMajor = i % 20 === 0;
      
      const tickStart = radius - 15;
      const tickEnd = isMajor ? radius - 30 : radius - 22;

      ctx.beginPath();
      ctx.moveTo(
        centerX + tickStart * Math.cos(angle),
        centerY + tickStart * Math.sin(angle)
      );
      ctx.lineTo(
        centerX + tickEnd * Math.cos(angle),
        centerY + tickEnd * Math.sin(angle)
      );
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.stroke();

      // Draw numbers
      if (i % 40 === 0) {
        const textRadius = radius - 45;
        const textX = centerX + textRadius * Math.cos(angle);
        const textY = centerY + textRadius * Math.sin(angle);
        
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(i.toString(), textX, textY);
      }
    }

    // Draw needle
    const needleAngle = startAngle + (Math.min(displaySpeed, 200) / 200) * totalAngle;
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + (radius - 35) * Math.cos(needleAngle),
      centerY + (radius - 35) * Math.sin(needleAngle)
    );
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 10;
    ctx.stroke();
    
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Draw center cap
    ctx.beginPath();
    ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [displaySpeed]);

  return (
    <div className="w-full max-w-lg mx-auto">
      <canvas ref={canvasRef} width={400} height={400} className="mx-auto w-full h-auto max-w-[400px]" />
      <div className="text-center mt-3 sm:mt-4">
        <div className="text-4xl sm:text-5xl font-bold text-white font-[var(--font-orbitron)]">
          {Math.round(displaySpeed)}
        </div>
        <div className="text-xs sm:text-sm text-slate-400 font-[var(--font-orbitron)] mt-1">
          KM/H
        </div>
      </div>
    </div>
  );
}


'use client';

import React, { useEffect, useRef } from 'react';

interface MatrixRainProps {
  text?: string;
  fontSize?: number;
  speed?: number;
  density?: number;
}

export const MatrixRain: React.FC<MatrixRainProps> = ({
  text = "",
  fontSize = 20,
  speed = 50,
  density = 0.02
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastFrameTimeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Performance optimization: Enable hardware acceleration
    ctx.imageSmoothingEnabled = false;

    // Set canvas size with proper DPR handling
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Debug: Log canvas dimensions
    console.log('MatrixRain canvas size:', canvas.width, canvas.height, 'DPR:', window.devicePixelRatio);

    // Matrix characters focused on "HAPPY BIRTHDAY AYA"
    const birthdayChars = ['H', 'A', 'P', 'P', 'Y', 'B', 'I', 'R', 'T', 'H', 'D', 'A', 'Y', 'A', 'Y', 'A'];
    const chars = birthdayChars;

    // Calculate columns based on actual canvas width (after DPR scaling)
    const columns = Math.floor(canvas.width / (fontSize * (window.devicePixelRatio || 1)));
    const drops: number[] = new Array(columns).fill(1);

    // Optimized animation function with frame rate control
    const animate = (timestamp?: number) => {
      // Frame rate control: limit to 30 FPS for matrix rain
      if (timestamp && timestamp - lastFrameTimeRef.current < 33) {
        requestAnimationFrame(animate);
        return;
      }
      lastFrameTimeRef.current = timestamp || 0;

      // Create trailing effect with reduced opacity for better performance
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#FF69B4'; // Romantic pink
      ctx.font = `${fontSize}px monospace`;

      // Use all available columns for full screen coverage
      const maxColumns = columns;

      for (let i = 0; i < maxColumns; i++) {
        // Select random character from "HAPPY BIRTHDAY AYA"
        const char = chars[Math.floor(Math.random() * chars.length)];

        // Optimized romantic twinkling effect
        const twinkle = Math.sin(Date.now() * 0.003 + i * 0.3) * 0.2 + 0.8; // Reduced frequency
        
        // Simplified romantic glow
        ctx.shadowColor = `rgba(255, 20, 147, ${twinkle * 0.5})`;
        ctx.shadowBlur = 8 + Math.sin(Date.now() * 0.002 + i) * 2; // Reduced blur variation
        
        // Simplified gradient for better performance
        ctx.fillStyle = `rgba(255, 182, 193, ${twinkle})`;

        // Use correct positioning for DPR scaling
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillText(char, x, y);

        // Reset drop position with reduced frequency
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.985) {
          drops[i] = 0;
        }

        drops[i]++;
      }
    };

    const interval = setInterval(animate, speed);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [text, fontSize, speed, density]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{
      background: 'radial-gradient(ellipse at center, #0a0010 0%, #000000 50%, #000000 100%)',
      boxShadow: 'inset 0 0 120px rgba(255, 105, 180, 0.08)'
    }}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 30% 70%, rgba(255, 20, 147, 0.03) 0%, transparent 50%), radial-gradient(circle at 70% 30%, rgba(255, 105, 180, 0.02) 0%, transparent 60%)',
          animation: 'pulse 4s ease-in-out infinite alternate'
        }}
      />
      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 0.3; }
          100% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}; 
"use client";

import { useEffect, useState } from "react";
import { CelebrationGifProps } from "./types";

export default function CelebrationGif({ isVisible = false, className = "" }: CelebrationGifProps) {
  const [particles, setParticles] = useState<Array<{
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
  }>>([]);

  useEffect(() => {
    if (!isVisible) {
      setParticles([]);
      return;
    }

    // Create initial burst of particles
    const initialParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: 50, // Start from center
      y: 50,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8 - 2, // Upward bias
      life: 1,
      color: Math.random() > 0.5 ? "#FF69B4" : "#000000" // Pink or black
    }));

    setParticles(initialParticles);

    // Animation loop
    const interval = setInterval(() => {
      setParticles(prev => 
        prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx * 0.1,
          y: particle.y + particle.vy * 0.1,
          vy: particle.vy + 0.1, // Gravity
          life: particle.life - 0.02
        })).filter(particle => particle.life > 0)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className={`absolute inset-0 pointer-events-none z-20 ${className}`}>
      {/* Confetti particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 rounded-full animate-pulse"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            backgroundColor: particle.color,
            opacity: particle.life,
            transform: `scale(${particle.life})`,
            boxShadow: `0 0 10px ${particle.color}`,
          }}
        />
      ))}

      {/* Balloons */}
      <div className="absolute top-10 left-10 celebration-bounce" style={{ animationDelay: '0.5s' }}>
        <div className="w-8 h-10 bg-pink-500 rounded-full relative">
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-black"></div>
        </div>
      </div>

      <div className="absolute top-20 right-20 celebration-bounce" style={{ animationDelay: '1s' }}>
        <div className="w-8 h-10 bg-black rounded-full relative">
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-pink-500"></div>
        </div>
      </div>

      <div className="absolute top-15 left-1/2 celebration-bounce" style={{ animationDelay: '1.5s' }}>
        <div className="w-8 h-10 bg-pink-400 rounded-full relative">
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-black"></div>
        </div>
      </div>

      {/* Sparkles */}
      <div className="absolute top-1/4 left-1/4 celebration-sparkle">
        <div className="w-3 h-3 bg-pink-500 rotate-45"></div>
      </div>

      <div className="absolute top-1/3 right-1/3 celebration-sparkle" style={{ animationDelay: '0.3s' }}>
        <div className="w-3 h-3 bg-black rotate-45"></div>
      </div>

      <div className="absolute bottom-1/4 left-1/3 celebration-sparkle" style={{ animationDelay: '0.6s' }}>
        <div className="w-3 h-3 bg-pink-400 rotate-45"></div>
      </div>

      {/* Celebration text */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-center">
        <div className="text-4xl font-bold text-pink-500 celebration-pulse">
          🎉
        </div>
        <div className="text-2xl font-bold text-black mt-2 celebration-bounce">
          YAY!
        </div>
      </div>

      {/* Fireworks effect */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="relative">
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="absolute w-1 h-8 bg-gradient-to-t from-pink-500 to-transparent animate-pulse"
              style={{
                transform: `rotate(${i * 45}deg)`,
                animationDelay: `${i * 0.1}s`,
                transformOrigin: 'bottom center'
              }}
            />
          ))}
        </div>
      </div>

      {/* Additional fireworks */}
      <div className="absolute top-1/3 left-1/3 transform -translate-x-1/2 -translate-y-1/2">
        <div className="relative">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="absolute w-1 h-6 bg-gradient-to-t from-black to-transparent animate-pulse"
              style={{
                transform: `rotate(${i * 60}deg)`,
                animationDelay: `${i * 0.15}s`,
                transformOrigin: 'bottom center'
              }}
            />
          ))}
        </div>
      </div>

      {/* Heart shapes */}
      <div className="absolute top-1/4 right-1/4 text-3xl text-pink-500 celebration-pulse">
        ♥
      </div>
      <div className="absolute bottom-1/3 left-1/4 text-2xl text-black celebration-bounce">
        ♥
      </div>
      <div className="absolute top-2/3 right-1/3 text-2xl text-pink-400 celebration-pulse">
        ♥
      </div>
    </div>
  );
} 
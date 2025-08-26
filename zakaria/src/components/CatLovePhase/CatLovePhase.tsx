'use client';

import React, { useState, useEffect } from 'react';

const CatLovePhase: React.FC = () => {
  const [showHearts, setShowHearts] = useState(false);

  useEffect(() => {
    console.log('🐱 Cat Love Phase entered!');
    
    // Show hearts after a short delay
    const timer = setTimeout(() => {
      setShowHearts(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Generate random pink hearts
  const generateHearts = () => {
    const hearts = [];
    for (let i = 0; i < 50; i++) {
      hearts.push({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 15 + 8,
        animationDelay: Math.random() * 4,
        animationDuration: Math.random() * 2 + 1.5
      });
    }
    return hearts;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Animated Pink Hearts Background */}
      {showHearts && (
        <div className="absolute inset-0 overflow-hidden">
          {generateHearts().map((heart) => {
                const heartSymbols = ['♥', '💖', '💕', '💗', '💓'];
                const heartColors = ['text-pink-400', 'text-pink-300', 'text-pink-500', 'text-rose-400', 'text-rose-300'];
                const randomSymbol = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
                const randomColor = heartColors[Math.floor(Math.random() * heartColors.length)];
                const animationType = Math.random() > 0.5 ? 'animate-bounce' : 'animate-pulse';
                
                return (
                  <div
                    key={heart.id}
                    className={`absolute ${randomColor} ${animationType}`}
                    style={{
                      left: `${heart.left}%`,
                      top: `${heart.top}%`,
                      fontSize: `${heart.size}px`,
                      animationDelay: `${heart.animationDelay}s`,
                      animationDuration: `${heart.animationDuration}s`,
                      textShadow: '0 0 8px rgba(236, 72, 153, 0.6)',
                      transform: `rotate(${Math.random() * 360}deg)`
                    }}
                  >
                    {randomSymbol}
                  </div>
                );
              })}
        </div>
      )}

      {/* Cat Love GIF - Centered */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="max-w-md max-h-md">
          <img
            src="/Cat Love GIF by KIKI.gif"
            alt="Cat Love Animation"
            className="w-full h-full object-contain rounded-lg shadow-2xl"
            onLoad={() => {
              console.log('🐱 Cat love GIF loaded successfully!');
            }}
            onError={(e) => {
              console.error('🐱 Error: Cat love GIF failed to load:', e);
            }}
          />
        </div>
      </div>



      {/* Auto-advance message */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-pink-300 text-center z-50">
        <p className="text-lg">Moving to next phase in 3 seconds...</p>
      </div>
    </div>
  );
};

export default CatLovePhase;

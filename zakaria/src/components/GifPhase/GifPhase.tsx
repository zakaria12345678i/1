'use client';

import React, { useState, useEffect, useCallback } from 'react';

const GifPhase: React.FC = () => {
  const [gifEnded, setGifEnded] = useState(false);
  
  // GIF duration in milliseconds
  const GIF_DURATION_MS = 5000;

  useEffect(() => {
    console.log('🎬 GIF Phase entered!');
    
    // Set a timer to mark GIF as ended
    const timer = setTimeout(() => {
      console.log('🎬 GIF duration completed');
      setGifEnded(true);
    }, GIF_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-30 bg-black flex items-center justify-center">
      {/* GIF Container - positioned bottom left */}
      <div 
        className="absolute"
        style={{
          bottom: '200px',
          left: '80px',
          maxWidth: '150px',
          maxHeight: '150px'
        }}
      >
        <img
          src="/biu.gif"
          alt="Finger Heart Gesture"
          className="w-full h-full object-contain"
          onError={(e) => {
            console.error('Error: GIF failed to load:', e);
          }}
        />
      </div>
      

    </div>
  );
};

export default GifPhase;

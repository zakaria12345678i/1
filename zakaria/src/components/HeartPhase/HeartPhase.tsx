'use client';

import React from 'react';

interface HeartPhaseProps {
  onComplete?: () => void;
}

export default function HeartPhase({ onComplete }: HeartPhaseProps) {
  React.useEffect(() => {
    // Simulate heart phase completion after 3 seconds
    const timer = setTimeout(() => {
      if (onComplete) {
        onComplete();
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-pink-100 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">💖</div>
        <h1 className="text-4xl font-bold text-red-600 mb-4">
          Heart Phase
        </h1>
        <p className="text-lg text-gray-700">
          Spreading love and joy...
        </p>
      </div>
    </div>
  );
}

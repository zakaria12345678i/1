"use client";

import { useEffect, useRef } from "react";
import { BirthdayVideoProps } from "./types";

export default function BirthdayVideo({ isVisible = false, className = "" }: BirthdayVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isVisible && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(console.error);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className={`absolute inset-0 pointer-events-none z-20 flex items-center justify-center ${className}`}>
      {/* Background overlay */}
      <div className="absolute inset-0" style={{ backgroundColor: '#4B002B' }}></div>
      
      {/* Video container */}
      <div className="relative z-10">
        <video
          ref={videoRef}
          className="max-w-2xl max-h-96 object-contain rounded-lg shadow-2xl border-4 border-pink-300"
          autoPlay
          muted
          loop={false}
          playsInline
        >
          <source src="/birthday-video.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
}

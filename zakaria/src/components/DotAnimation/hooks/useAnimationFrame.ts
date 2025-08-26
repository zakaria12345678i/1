import { useRef, useCallback } from 'react';

interface UseAnimationFrameOptions {
  targetFPS?: number;
  onFrame?: (timestamp: number) => void;
}

export function useAnimationFrame(options: UseAnimationFrameOptions = {}) {
  const { targetFPS = 60, onFrame } = options;
  const animationRef = useRef<number | undefined>(undefined);
  const lastFrameTimeRef = useRef<number>(0);
  const frameInterval = 1000 / targetFPS;

  const startAnimation = useCallback((callback: (timestamp: number) => void) => {
    const animate = (timestamp: number) => {
      // Frame rate control
      if (timestamp - lastFrameTimeRef.current < frameInterval) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      
      lastFrameTimeRef.current = timestamp;
      callback(timestamp);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [frameInterval]);

  const stopAnimation = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
    }
  }, []);

  const isRunning = useCallback(() => {
    return animationRef.current !== undefined;
  }, []);

  return {
    startAnimation,
    stopAnimation,
    isRunning
  };
}

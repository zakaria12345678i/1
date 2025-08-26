import { useRef, useCallback } from 'react';
import { createParticle, updateParticles } from '../utils/dotRenderer';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface UseRomanticParticlesOptions {
  maxParticles?: number;
  creationFrequency?: number;
}

export function useRomanticParticles(options: UseRomanticParticlesOptions = {}) {
  const { maxParticles = 30, creationFrequency = 3 } = options;
  
  const particlesRef = useRef<Particle[]>([]);
  const frameCountRef = useRef<number>(0);

  const shouldCreateParticle = useCallback(() => {
    frameCountRef.current++;
    // Only create particles every few frames to reduce load
    return frameCountRef.current % creationFrequency === 0 && Math.random() < 0.01;
  }, [creationFrequency]);

  const addParticle = useCallback((canvasWidth: number, canvasHeight: number) => {
    if (particlesRef.current.length < maxParticles) {
      particlesRef.current.push(createParticle(canvasWidth, canvasHeight));
    }
  }, [maxParticles]);

  const updateParticlesState = useCallback((canvasWidth: number, canvasHeight: number) => {
    updateParticles(particlesRef.current, canvasWidth, canvasHeight);
    
    // Limit particle count for performance
    if (particlesRef.current.length > maxParticles) {
      particlesRef.current = particlesRef.current.slice(-maxParticles);
    }
  }, [maxParticles]);

  const getParticles = useCallback(() => {
    return particlesRef.current;
  }, []);

  const clearParticles = useCallback(() => {
    particlesRef.current = [];
  }, []);

  return {
    particlesRef,
    shouldCreateParticle,
    addParticle,
    updateParticlesState,
    getParticles,
    clearParticles
  };
}

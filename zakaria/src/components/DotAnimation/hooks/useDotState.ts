import { useRef, useCallback } from 'react';
import { Dot } from '../types';

interface UseDotStateOptions {
  maxDots?: number;
  dotsPerPosition?: number;
}

export function useDotState(options: UseDotStateOptions = {}) {
  const { maxDots = 500, dotsPerPosition = 1 } = options;
  
  const dotsRef = useRef<Dot[]>([]);
  const currentWordRef = useRef<number>(0);
  const isTransitioningRef = useRef<boolean>(false);
  const transitionStartTimeRef = useRef<number>(0);
  const isScalingInRef = useRef<boolean>(false);
  const scaleInStartTimeRef = useRef<number>(0);
  const scatterTargetsRef = useRef<{x: number, y: number}[]>([]);
  const hasWordSwitchedRef = useRef<boolean>(false);

  const initializeDots = useCallback((canvasWidth: number, canvasHeight: number) => {
    const dots: Dot[] = [];
    
    for (let i = 0; i < maxDots; i++) {
      dots.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        targetX: canvasWidth / 2,
        targetY: canvasHeight / 2,
        vx: 0,
        vy: 0,
        active: false,
        opacity: 0,
        scale: 1,
        baseScale: 1,
        shakeX: 0,
        shakeY: 0,
      });
    }

    dotsRef.current = dots;
    return dots;
  }, [maxDots]);

  const startTransition = useCallback((timestamp: number) => {
    isTransitioningRef.current = true;
    hasWordSwitchedRef.current = false;
    transitionStartTimeRef.current = timestamp;
  }, []);

  const startScaleIn = useCallback((timestamp: number) => {
    isScalingInRef.current = true;
    scaleInStartTimeRef.current = timestamp;
  }, []);

  const resetTransitionState = useCallback(() => {
    isTransitioningRef.current = false;
    scatterTargetsRef.current = [];
    hasWordSwitchedRef.current = false;
  }, []);

  const resetScaleInState = useCallback(() => {
    isScalingInRef.current = false;
  }, []);

  const nextWord = useCallback(() => {
    currentWordRef.current++;
    return currentWordRef.current;
  }, []);

  const getCurrentWordIndex = useCallback(() => {
    return currentWordRef.current;
  }, []);

  const isTransitioning = useCallback(() => {
    return isTransitioningRef.current;
  }, []);

  const isScalingIn = useCallback(() => {
    return isScalingInRef.current;
  }, []);

  return {
    dots: dotsRef.current,
    dotsRef,
    currentWordRef,
    isTransitioningRef,
    transitionStartTimeRef,
    isScalingInRef,
    scaleInStartTimeRef,
    scatterTargetsRef,
    hasWordSwitchedRef,
    initializeDots,
    startTransition,
    startScaleIn,
    resetTransitionState,
    resetScaleInState,
    nextWord,
    getCurrentWordIndex,
    isTransitioning,
    isScalingIn
  };
}

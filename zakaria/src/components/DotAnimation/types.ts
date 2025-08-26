export interface Dot {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  active: boolean;
  opacity: number;
  scale: number;
  baseScale: number;
  shakeX: number;
  shakeY: number;
}

export interface DotAnimationProps {
  words?: string[];
  dotSize?: number;
  letterSpacing?: number;
  dotSpacing?: number;
  wordTransitionDelay?: number;
  transitionDuration?: number;
  scaleInDuration?: number;
  dotsPerPosition?: number;
  onWordChange?: (word: string, index: number) => void;
} 
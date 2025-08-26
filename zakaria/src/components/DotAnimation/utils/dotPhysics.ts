import { Dot } from '../types';

interface PhysicsOptions {
  easing: number;
  springForce: number;
  damping: number;
  vibrationIntensity: number;
}

export function updateDotPhysics(
  dot: Dot,
  options: PhysicsOptions
): void {
  const { easing, springForce, damping, vibrationIntensity } = options;
  
  // Calculate movement
  const dx = dot.targetX - dot.x;
  const dy = dot.targetY - dot.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Apply easing for smooth base movement
  const easingX = dx * easing;
  const easingY = dy * easing;
  
  if (distance > 5) {
    // Far from target: use pure easing
    dot.x += easingX;
    dot.y += easingY;
    dot.vx *= 0.8; // Quickly dampen any remaining velocity
    dot.vy *= 0.8;
  } else {
    // Close to target: blend easing with light spring
    dot.vx += dx * springForce;
    dot.vy += dy * springForce;
    dot.vx *= damping;
    dot.vy *= damping;
    
    dot.x += easingX + dot.vx;
    dot.y += easingY + dot.vy;
  }
}

export function updateDotOpacity(dot: Dot, fadeSpeed: number = 0.08): void {
  if (dot.active) {
    dot.opacity = Math.min(1, dot.opacity + fadeSpeed);
  } else {
    dot.opacity = Math.max(0, dot.opacity - fadeSpeed);
  }
}

export function updateDotVibration(
  dot: Dot,
  isTransitioning: boolean,
  isScalingIn: boolean,
  vibrationIntensity: number = 0.2
): void {
  // Reset scale and add subtle vibration when not transitioning or scaling in
  if (!isTransitioning && !isScalingIn) {
    dot.scale = 1;
    // Add subtle continuous vibration for active dots
    if (dot.active) {
      dot.shakeX = (Math.random() - 0.5) * vibrationIntensity;
      dot.shakeY = (Math.random() - 0.5) * vibrationIntensity;
    } else {
      dot.shakeX = 0;
      dot.shakeY = 0;
    }
  }
}

export function calculateDotScale(
  dot: Dot,
  timestamp: number,
  dotIndex: number,
  isTransitioning: boolean,
  isScalingIn: boolean,
  transitionProgress: number = 0,
  scaleInProgress: number = 0
): number {
  let scale = dot.baseScale;

  if (isTransitioning) {
    if (transitionProgress < 0.5) {
      // Phase 1: Scatter dots - show more dots with brightening effect
      const scatterProgress = transitionProgress * 2;
      scale = 1 + scatterProgress * 0.5; // Brighter/bigger during scatter
    } else {
      // Phase 2: Gather animation
      const gatherProgress = (transitionProgress - 0.5) * 2;
      scale = 0.7 + gatherProgress * 0.3;
    }
  } else if (isScalingIn) {
    // Scale-in effect for new word
    const easeOut = 1 - Math.pow(1 - scaleInProgress, 3);
    scale = 0.9 + 0.1 * easeOut;
  } else {
    // Normal state with romantic pulsing effect
    const pulse = 1 + Math.sin(timestamp * 0.003 + dotIndex * 0.1) * 0.15;
    scale = pulse;
  }

  return scale;
}

export function getPhysicsOptions(isTransitioning: boolean): PhysicsOptions {
  if (isTransitioning) {
    return {
      easing: 0.15, // Slower during scatter/gather
      springForce: 0.04, // Moderate spring force
      damping: 0.92, // Higher damping to reduce bounce
      vibrationIntensity: 0.2
    };
  }
  
  return {
    easing: 0.12, // Default smooth easing factor
    springForce: 0.02, // Default spring force
    damping: 0.92, // Higher damping to reduce bounce
    vibrationIntensity: 0.2
  };
}

import { Dot } from '../types';

interface RenderOptions {
  dotSize: number;
  timestamp: number;
}

export function renderDot(
  ctx: CanvasRenderingContext2D,
  dot: Dot,
  dotIndex: number,
  options: RenderOptions
): void {
  const { dotSize, timestamp } = options;
  
  if (dot.opacity <= 0) return;

  // Apply transformations
  const drawX = dot.x + dot.shakeX;
  const drawY = dot.y + dot.shakeY;
  const scaledDotSize = dotSize * dot.scale * dot.baseScale;
  
  // Romantic pulsing effect
  const pulse = 1 + Math.sin(timestamp * 0.003 + dotIndex * 0.1) * 0.15;
  
  // Optimized glow effect
  ctx.shadowBlur = Math.min(20 * dot.scale * dot.baseScale * pulse, 15);
  ctx.shadowColor = `rgba(255, 182, 193, ${dot.opacity * 0.6})`;
  
  // Outer romantic aura
  ctx.beginPath();
  ctx.arc(drawX, drawY, (scaledDotSize + 4) * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 105, 180, ${dot.opacity * 0.3})`;
  ctx.fill();
  
  // Main romantic dot
  ctx.beginPath();
  ctx.arc(drawX, drawY, scaledDotSize * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 182, 193, ${Math.min(dot.opacity * 0.9, 1)})`;
  ctx.fill();
  
  // Sparkly center
  ctx.beginPath();
  ctx.arc(drawX, drawY, scaledDotSize * 0.3 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(dot.opacity * 1.4, 1)})`;
  ctx.fill();
  
  // Reset shadow
  ctx.shadowBlur = 0;
}

export function renderRomanticParticles(
  ctx: CanvasRenderingContext2D,
  particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
  }>
): void {
  particles.forEach(particle => {
    if (particle.life > 0) {
      ctx.save();
      ctx.globalAlpha = particle.life * 0.6;
      ctx.fillStyle = `rgba(255, 182, 193, ${particle.life})`;
      ctx.shadowColor = `rgba(255, 105, 180, ${particle.life})`;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
}

export function updateParticles(
  particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
  }>,
  canvasWidth: number,
  canvasHeight: number
): void {
  // Update particle positions and life
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life -= 0.01;
    
    // Remove dead particles
    if (particle.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

export function createParticle(
  canvasWidth: number,
  canvasHeight: number
): {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
} {
  return {
    x: Math.random() * canvasWidth,
    y: canvasHeight + 10,
    vx: (Math.random() - 0.5) * 2,
    vy: -Math.random() * 3 - 1,
    life: 1
  };
}

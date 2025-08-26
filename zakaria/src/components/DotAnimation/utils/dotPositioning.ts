import { Dot } from '../types';
import { DOT_PATTERNS } from '../constants';

interface PositionOptions {
  dotSize: number;
  letterSpacing: number;
  dotSpacing: number;
  dotsPerPosition: number;
}

export function calculateWordLayout(
  word: string,
  canvasWidth: number,
  canvasHeight: number,
  options: PositionOptions
): { totalWidth: number; startX: number; startY: number } {
  const { dotSize, letterSpacing, dotSpacing } = options;
  
  // Calculate total width with improved spacing and accuracy
  let totalWidth = 0;
  for (let i = 0; i < word.length; i++) {
    const char = word[i];
    const pattern = DOT_PATTERNS[char];
    if (pattern && pattern[0]) {
      totalWidth += pattern[0].length * (dotSize + dotSpacing);
      if (i < word.length - 1) totalWidth += letterSpacing;
    }
  }

  // Center the word on canvas
  const startX = (canvasWidth - totalWidth) / 2;
  const startY = (canvasHeight - 7 * (dotSize + dotSpacing)) / 2;

  return { totalWidth, startX, startY };
}

export function updateDotsForWord(
  dots: Dot[],
  word: string,
  canvasWidth: number,
  canvasHeight: number,
  options: PositionOptions
): void {
  const { dotSize, letterSpacing, dotSpacing, dotsPerPosition } = options;
  const { startX, startY } = calculateWordLayout(word, canvasWidth, canvasHeight, options);
  
  let dotIndex = 0;
  let currentX = startX;

  // Assign target positions for active dots
  for (const char of word) {
    const pattern = DOT_PATTERNS[char];
    if (!pattern) {
      console.warn(`Missing pattern for character: "${char}" in word "${word}"`);
      continue;
    }

    for (let row = 0; row < pattern.length; row++) {
      for (let col = 0; col < pattern[row].length; col++) {
        if (pattern[row][col] === 1) {
          // Create multiple dots for each pattern position
          for (let i = 0; i < dotsPerPosition && dotIndex < dots.length; i++) {
            const dot = dots[dotIndex];
            const baseX = currentX + col * (dotSize + dotSpacing) + dotSize / 2;
            const baseY = startY + row * (dotSize + dotSpacing) + dotSize / 2;
            
            // Add better spread around the base position for multiple dots
            let offsetX = 0, offsetY = 0;
            if (dotsPerPosition > 1) {
              // Create a more organized spread for better letter definition
              const angle = (i / dotsPerPosition) * 2 * Math.PI;
              const distance = (dotSize * 0.6) + (Math.random() * dotSize * 0.4);
              offsetX = Math.cos(angle) * distance;
              offsetY = Math.sin(angle) * distance;
            }
            
            dot.targetX = baseX + offsetX;
            dot.targetY = baseY + offsetY;
            dot.active = true;
            dot.baseScale = 1;
            dotIndex++;
          }
        }
      }
    }

    // Add letter spacing after each character
    currentX += pattern[0].length * (dotSize + dotSpacing) + letterSpacing;
  }

  // Deactivate unused dots
  for (let i = dotIndex; i < dots.length; i++) {
    dots[i].active = false;
    dots[i].baseScale = 1;
    dots[i].targetX = Math.random() * canvasWidth;
    dots[i].targetY = Math.random() * canvasHeight;
  }
}

export function generateScatterTargets(
  dots: Dot[],
  canvasWidth: number,
  canvasHeight: number
): {x: number, y: number}[] {
  const targets: {x: number, y: number}[] = [];
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;

  dots.forEach((dot, index) => {
    if (dot.active) {
      // Create romantic spiral/heart-like scatter pattern
      const angle = (index * 2.618) + Math.random() * Math.PI; // Golden ratio
      const distance = (Math.random() * 0.8 + 0.4) * Math.min(canvasWidth, canvasHeight) * 0.7;
      
      // Add some heart-curve influence for romantic effect
      const heartInfluence = Math.sin(angle * 2) * 50;
      
      targets[index] = {
        x: centerX + Math.cos(angle) * distance + heartInfluence,
        y: centerY + Math.sin(angle) * distance + Math.abs(heartInfluence) * 0.5
      };
    }
  });

  return targets;
}

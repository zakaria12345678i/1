"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { Dot, DotAnimationProps } from "./types";
import { DOT_PATTERNS } from "./constants";

export default function DotAnimation({
  words = ["HAPPY", "BIRTHDAY", "TO", "U", "AYA"],
  dotSize = 3, // Bigger dots for better visibility
  letterSpacing = 50, // Better spacing between letters
  dotSpacing = 5, // Better spacing between dots
  wordTransitionDelay = 2500, // More time to read each word
  transitionDuration = 1800, // Smoother transitions
  scaleInDuration = 800, // Better scale-in effect
  dotsPerPosition = 5, // More dots for richer animation
  onWordChange,
}: DotAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const dotsRef = useRef<Dot[]>([]);
  const currentWordRef = useRef<number>(0);
  const isTransitioningRef = useRef<boolean>(false);
  const transitionStartTimeRef = useRef<number>(0);
  const isScalingInRef = useRef<boolean>(false);
  const scaleInStartTimeRef = useRef<number>(0);
  const scatterTargetsRef = useRef<{x: number, y: number}[]>([]);
  const hasWordSwitchedRef = useRef<boolean>(false);
  const romanticParticlesRef = useRef<{x: number, y: number, vx: number, vy: number, life: number}[]>([]);
  const lastFrameTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Performance optimization: Throttle particle creation
  const shouldCreateParticle = useCallback(() => {
    frameCountRef.current++;
    // Only create particles every 2 frames for more particles (reduced from 3)
    return frameCountRef.current % 2 === 0 && Math.random() < 0.02; // Increased probability
  }, []);

  useEffect(() => {
    try {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }

      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        return;
      }

      // Performance optimization: Enable hardware acceleration
      ctx.imageSmoothingEnabled = false;

      // Set canvas size
      const resizeCanvas = () => {
        try {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          canvas.style.width = rect.width + 'px';
          canvas.style.height = rect.height + 'px';
          
          ctx.scale(dpr, dpr);
        } catch (err) {
          console.error('DotAnimation: Error in resizeCanvas:', err);
          setError('Canvas resize error');
        }
      };

      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);
      
      // Initialize dots with reduced count for better performance
      const initializeDots = () => {
        try {
          const dots: Dot[] = [];
          
          // Create enough dots for the largest word, but cap it for performance
          const maxDots = Math.min(
            Math.max(...words.map(word => {
              let count = 0;
              for (const char of word) {
                const pattern = DOT_PATTERNS[char];
                if (pattern) {
                  count += pattern.flat().filter(v => v === 1).length * dotsPerPosition;
                }
              }
              return count;
            })),
            500 // Increased cap for better word display
          );
          
          // Use visual dimensions for dot initialization
          const visualWidth = canvas.width / (window.devicePixelRatio || 1);
          const visualHeight = canvas.height / (window.devicePixelRatio || 1);
          
          for (let i = 0; i < maxDots; i++) {
            dots.push({
              x: Math.random() * visualWidth,
              y: Math.random() * visualHeight,
              targetX: visualWidth / 2,
              targetY: visualHeight / 2,
              vx: 0,
              vy: 0,
              active: false,
              opacity: 0,
              scale: 1,
              baseScale: 1,
              shakeX: 0,
              shakeY: 0
            });
          }
          
          dotsRef.current = dots;
          updateDotsForWord(words[0]);
          // Call the callback for the initial word
          if (onWordChange) {
            onWordChange(words[0], 0);
          }
        } catch (err) {
          console.error('DotAnimation: Error in initializeDots:', err);
          setError('Dot initialization error');
        }
      };

      // Update dots positions for a word
      const updateDotsForWord = (word: string) => {
        try {
          const dots = dotsRef.current;
          let dotIndex = 0;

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

          // Use visual dimensions (after DPR scaling) for positioning with improved centering
          const visualWidth = canvas.width / (window.devicePixelRatio || 1);
          const visualHeight = canvas.height / (window.devicePixelRatio || 1);
          const startX = (visualWidth - totalWidth) / 2;
          const startY = (visualHeight - 7 * (dotSize + dotSpacing)) / 2;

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
                    dot.baseScale = 1; // Keep original scale
                    dotIndex++;
                  }
                }
              }
            }

            // Improved letter spacing - add spacing after each character
            currentX += pattern[0].length * (dotSize + dotSpacing) + letterSpacing;
          }

          // Deactivate unused dots
          for (let i = dotIndex; i < dots.length; i++) {
            dots[i].active = false;
            dots[i].baseScale = 1;
            dots[i].targetX = Math.random() * (canvas.width / (window.devicePixelRatio || 1));
            dots[i].targetY = Math.random() * (canvas.height / (window.devicePixelRatio || 1));
          }
        } catch (err) {
          console.error('DotAnimation: Error in updateDotsForWord:', err);
          setError('Word update error');
        }
      };

      // Optimized animation loop with frame rate control
      const animate = (timestamp?: number) => {
        try {
          // Frame rate control: limit to 60 FPS
          if (timestamp && timestamp - lastFrameTimeRef.current < 16) {
            animationRef.current = requestAnimationFrame(animate);
            return;
          }
          lastFrameTimeRef.current = timestamp || 0;

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const dots = dotsRef.current;
          
          // Calculate visual dimensions for positioning
          const visualWidth = canvas.width / (window.devicePixelRatio || 1);
          const visualHeight = canvas.height / (window.devicePixelRatio || 1);
          
          // Handle transition effect with scattering
          if (isTransitioningRef.current && timestamp) {
            const elapsed = timestamp - transitionStartTimeRef.current;
            const progress = Math.min(elapsed / transitionDuration, 1);
            
            // Two-phase transition: scatter (0-0.5) then gather (0.5-1)
            if (progress < 0.5) {
              // Phase 1: Scatter dots - show more dots with brightening effect
              const scatterProgress = progress * 2; // 0 to 1 for first half
              dots.forEach((dot, index) => {
                // Show more dots during scatter for dramatic effect
                const wasActive = dot.active;
                const shouldAddExtraDot = !dot.active && (Math.random() < 0.4 && scatterProgress > 0.2); // Reduced probability
                
                if (wasActive || shouldAddExtraDot) {
                  // Temporarily activate extra dots for scatter effect
                  if (shouldAddExtraDot) {
                    dot.opacity = Math.min(0.7, dot.opacity + 0.05);
                  }
                  // Generate romantic scatter targets
                  if (scatterTargetsRef.current.length <= index) {
                    const centerX = visualWidth / 2;
                    const centerY = visualHeight / 2;
                    
                    // Create romantic spiral/heart-like scatter pattern
                    const angle = (index * 2.618) + Math.random() * Math.PI; // Golden ratio for natural distribution
                    const distance = (Math.random() * 0.8 + 0.4) * Math.min(visualWidth, visualHeight) * 0.7;
                    
                    // Add some heart-curve influence for romantic effect
                    const heartInfluence = Math.sin(angle * 2) * 50;
                    
                    scatterTargetsRef.current[index] = {
                      x: centerX + Math.cos(angle) * distance + heartInfluence,
                      y: centerY + Math.sin(angle) * distance + Math.abs(heartInfluence) * 0.5
                    };
                  }
                  
                  // Move towards scatter target
                  const scatterTarget = scatterTargetsRef.current[index];
                  if (scatterTarget) {
                    dot.targetX = scatterTarget.x;
                    dot.targetY = scatterTarget.y;
                  }
                  
                  // Brightening and scale effect during scatter
                  dot.scale = 1 + scatterProgress * 0.5; // Brighter/bigger during scatter
                  dot.opacity = Math.min(1, dot.opacity + 0.1); // Extra brightness
                }
              });
            } else {
              // Phase 2: Gather to form next word (at 50% progress)
              // Switch to next word only once during this phase
              if (progress >= 0.5 && !hasWordSwitchedRef.current) {
                hasWordSwitchedRef.current = true;
                
                // Check if we've reached the last word
                if (currentWordRef.current < words.length - 1) {
                  // Move to next word
                  currentWordRef.current = currentWordRef.current + 1;
                  const newWord = words[currentWordRef.current];
                  updateDotsForWord(newWord);
                  // Call the callback when word changes
                  if (onWordChange) {
                    onWordChange(newWord, currentWordRef.current);
                  }
                } else {
                  // We're at the last word, don't loop back
                  // No more transitions needed
                }
              }
              
              // Gather animation
              const gatherProgress = (progress - 0.5) * 2; // 0 to 1 for second half
              dots.forEach(dot => {
                if (dot.active) {
                  // Scale back up during gather
                  dot.scale = 0.7 + gatherProgress * 0.3;
                }
              });
            }
            
            // When transition is complete
            if (progress >= 1) {
              isTransitioningRef.current = false;
              scatterTargetsRef.current = []; // Clear scatter targets
              hasWordSwitchedRef.current = false; // Reset word switch flag
              
              // Start scale-in effect for new word
              isScalingInRef.current = true;
              scaleInStartTimeRef.current = timestamp;
              
              // Reset effects
              dots.forEach(dot => {
                dot.scale = dot.active ? 0.9 : 1;
                dot.shakeX = 0;
                dot.shakeY = 0;
              });
            }
          }
          
          // Handle scale-in effect for new word
          if (isScalingInRef.current && timestamp) {
            const elapsed = timestamp - scaleInStartTimeRef.current;
            const progress = Math.min(elapsed / scaleInDuration, 1);
            
            // Ease-out cubic for smooth scale-in
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            dots.forEach(dot => {
              if (dot.active) {
                // Scale from 0.9 to 1
                dot.scale = 0.9 + 0.1 * easeOut;
              }
            });
            
            if (progress >= 1) {
              isScalingInRef.current = false;
            }
          }

          // Add romantic floating particles (optimized)
          if (shouldCreateParticle()) {
            romanticParticlesRef.current.push({
              x: Math.random() * canvas.width,
              y: canvas.height + 10,
              vx: (Math.random() - 0.5) * 2,
              vy: -Math.random() * 3 - 1,
              life: 1
            });
          }

          // Limit particle count for performance
          if (romanticParticlesRef.current.length > 40) { // Increased from 30 for more birthday particles
            romanticParticlesRef.current = romanticParticlesRef.current.slice(-40);
          }

          // Update and draw romantic particles
          romanticParticlesRef.current = romanticParticlesRef.current.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.01;
            
            if (particle.life > 0) {
              ctx.save();
              ctx.globalAlpha = particle.life * 0.8; // More visible particles (increased from 0.6)
              ctx.fillStyle = `rgba(255, 182, 193, ${particle.life})`;
              ctx.shadowColor = `rgba(255, 105, 180, ${particle.life})`;
              ctx.shadowBlur = 12; // Bigger shadow (increased from 8)
              ctx.beginPath();
              ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2); // Bigger particles (increased from 2)
              ctx.fill();
              ctx.restore();
              return true;
            }
            return false;
          });

          // Update dots with optimized physics
          dots.forEach(dot => {
            // Reset scale and add subtle vibration when not transitioning or scaling in
            if (!isTransitioningRef.current && !isScalingInRef.current) {
              dot.scale = 1;
              // Add subtle continuous vibration for active dots (reduced intensity)
              if (dot.active) {
                const vibrationIntensity = 0.2; // Reduced from 0.3
                dot.shakeX = (Math.random() - 0.5) * vibrationIntensity;
                dot.shakeY = (Math.random() - 0.5) * vibrationIntensity;
              } else {
                dot.shakeX = 0;
                dot.shakeY = 0;
              }
            }
            
            // Optimized easing animation
            const dx = dot.targetX - dot.x;
            const dy = dot.targetY - dot.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Use faster movement during scattering
            let easing = 0.18; // Faster default easing factor (increased from 0.12)
            let springForce = 0.03; // Slightly stronger spring force (increased from 0.02)
            const damping = 0.90; // Slightly lower damping for more responsive movement
            
            // Even faster movement during transitions for birthday excitement!
            if (isTransitioningRef.current) {
              easing = 0.25; // Much faster during scatter/gather (increased from 0.15)
              springForce = 0.06; // Stronger spring force for birthday energy
            }
            
            // Apply easing for smooth base movement
            const easingX = dx * easing;
            const easingY = dy * easing;
            
            // Add subtle spring physics only when close to target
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

            // Update opacity
            if (dot.active) {
              dot.opacity = Math.min(1, dot.opacity + 0.12); // Faster opacity increase (increased from 0.08)
            } else {
              dot.opacity = Math.max(0, dot.opacity - 0.12); // Faster opacity decrease (increased from 0.08)
            }

            // Draw dot with optimized glow effect
            if (dot.opacity > 0) {
              // Apply transformations
              const drawX = dot.x + dot.shakeX;
              const drawY = dot.y + dot.shakeY;
              const scaledDotSize = dotSize * dot.scale * dot.baseScale;
              
              // Romantic pulsing effect (optimized)
              const time = timestamp || 0;
              const dotIndex = dots.indexOf(dot);
              const pulse = 1 + Math.sin(time * 0.003 + dotIndex * 0.1) * 0.15;
              
              // Special birthday effect for heart symbol - extra sparkly!
              const isHeartSymbol = words[currentWordRef.current] === "♥";
              const birthdayPulse = isHeartSymbol ? 1 + Math.sin(time * 0.005 + dotIndex * 0.2) * 0.3 : pulse;
              const birthdayGlow = isHeartSymbol ? 25 : 15; // Extra glow for heart
              
              // Optimized glow effect
              ctx.shadowBlur = Math.min(20 * dot.scale * dot.baseScale * birthdayPulse, birthdayGlow); // Extra glow for birthday
              ctx.shadowColor = `rgba(255, 182, 193, ${dot.opacity * 0.8})`; // More visible glow
              
              // Outer romantic aura (simplified)
              ctx.beginPath();
              ctx.arc(drawX, drawY, (scaledDotSize + 4) * birthdayPulse, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 105, 180, ${dot.opacity * 0.4})`; // More visible aura
              ctx.fill();
              
              // Main romantic dot
              ctx.beginPath();
              ctx.arc(drawX, drawY, scaledDotSize * birthdayPulse, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 182, 193, ${Math.min(dot.opacity * 1.0, 1)})`; // More vibrant
              ctx.fill();
              
              // Sparkly center - extra sparkly for birthday!
              ctx.beginPath();
              ctx.arc(drawX, drawY, scaledDotSize * 0.4 * birthdayPulse, 0, Math.PI * 2); // Bigger sparkle
              ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(dot.opacity * 1.6, 1)})`; // Brighter sparkle
              ctx.fill();
              
              ctx.shadowBlur = 0;
            }
          });

          animationRef.current = requestAnimationFrame(animate);
        } catch (err) {
          console.error('DotAnimation: Error in animate:', err);
          setError('Animation error');
        }
      };

      // Start animation
      initializeDots();
      animationRef.current = requestAnimationFrame(animate);
      setIsInitialized(true);

      // Word transition timer
      let wordInterval: NodeJS.Timeout;
      
      const startWordTransition = () => {
        // Check if we've reached the last word
        if (currentWordRef.current >= words.length - 1) {
          // Animation complete - don't start another transition
          return;
        }
        
        // Check if current word is empty string - if so, show it briefly
        const currentWord = words[currentWordRef.current];
        if (currentWord === "") {
          // Show empty string for 0.3 seconds, then move to next word
          wordInterval = setTimeout(() => {
            currentWordRef.current = currentWordRef.current + 1;
            const nextWord = words[currentWordRef.current];
            
            // Update dots for the next word
            updateDotsForWord(nextWord);
            
            // Call callback for the next word
            if (onWordChange) {
              onWordChange(nextWord, currentWordRef.current);
            }
            
            // Schedule next transition
            wordInterval = setTimeout(startWordTransition, wordTransitionDelay);
          }, 300); // 0.3 seconds for empty string
          return;
        }
        
        // Start transition effect for non-empty words
        isTransitioningRef.current = true;
        hasWordSwitchedRef.current = false; // Reset at start of transition
        transitionStartTimeRef.current = performance.now();
        
        // Schedule next transition with normal delay
        wordInterval = setTimeout(startWordTransition, wordTransitionDelay);
      };
      
      // Start the first transition - if first word is empty, start with 0.3s delay
      const firstWord = words[0];
      const initialDelay = firstWord === "" ? 300 : wordTransitionDelay; // 0.3 seconds for empty, normal delay for others
      wordInterval = setTimeout(startWordTransition, initialDelay);

      // Cleanup
      return () => {
        window.removeEventListener("resize", resizeCanvas);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        if (wordInterval) {
          clearTimeout(wordInterval);
        }
      };
    } catch (err) {
      console.error('DotAnimation: Critical error during initialization:', err);
      setError('Initialization error');
    }
  }, [words, dotSize, letterSpacing, dotSpacing, wordTransitionDelay, transitionDuration, scaleInDuration, dotsPerPosition, shouldCreateParticle]);

  // Show error state if something went wrong
  if (error) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-red-400 text-center p-4">
        <div>
          <div className="text-2xl mb-2">⚠️</div>
          <div className="text-lg mb-2">Animation Error</div>
          <div className="text-sm opacity-75">{error}</div>
          <button 
            onClick={() => setError(null)} 
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show loading state while initializing
  if (!isInitialized) {
    return (
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
} 
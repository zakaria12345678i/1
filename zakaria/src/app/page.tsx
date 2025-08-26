"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { TypingText } from '@/components/TypingText/TypingText';
import DotAnimation from '@/components/DotAnimation/DotAnimation';
import AnimatedCake from '@/components/AnimatedCake/AnimatedCake';
import BirthdayVideo from '@/components/BirthdayVideo/BirthdayVideo';
import GifPhase from '@/components/GifPhase/GifPhase';
import HeartPhase from '@/components/HeartPhase/HeartPhase';
import CatLovePhase from '@/components/CatLovePhase/CatLovePhase';
import { MatrixRain } from '@/components/MatrixRain/MatrixRain';

export default function HomePage() {
  const [showCelebration, setShowCelebration] = useState(false);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [openingSequence, setOpeningSequence] = useState({
    phase: 'firstText', // Start with first text phase
    showFirstText: true, // Show first text initially
    showSecondText: false, // Second text not shown yet
    showThirdText: false, // Third text not shown yet
    showFourthText: false, // Fourth text not shown yet
    showBurst: false, // No burst yet
    showFlash: false, // No flash yet
    backgroundOpacity: 0, // Start with black background
    textFormed: false,
    burstComplete: false,
    confettiCount: 0,
    glitchIntensity: 0,
    whiteFlash: false
  });

  // Custom words for the animation - focused on birthday message!
  const customWords = ["","","3", "2", "1", "0", "HAPPY", "BIRTHDAY", "TO", "U", "AYA", "♥"];
  
  // Calculate responsive values based on screen size
  const calculateResponsiveValues = () => {
    const { width, height } = screenSize;
    const minDimension = Math.min(width, height);
    
    // For BIRTHDAY (8 letters), we need very compact sizing
    // Each letter pattern is 5 dots wide, so we need:
    // 8 letters * 5 dots * dotSize + 7 * letterSpacing to fit in width
    
    // Calculate maximum possible dot size to fit "BIRTHDAY"
    const maxWordLength = 8; // BIRTHDAY is the longest
    const dotsPerLetter = 5; // Each letter pattern is 5 dots wide
    const availableWidth = width * 0.95; // Use 95% of screen width
    
    // Work backwards from available width
    // totalWidth = 8 letters * 5 dots * (dotSize + dotSpacing) + 7 * letterSpacing
    // Simplified: totalWidth ≈ 40 * dotSize + 40 * dotSpacing + 7 * letterSpacing
    
    // Ultra compact values for mobile and desktop
    let dotSize, letterSpacing, dotSpacing;
    
    if (width < 768) { // Mobile
      dotSize = 2; // Very small dots
      letterSpacing = 8; // Minimal letter spacing
      dotSpacing = 2; // Minimal dot spacing
    } else if (width < 1024) { // Tablet
      dotSize = 3;
      letterSpacing = 12;
      dotSpacing = 3;
    } else { // Desktop
      dotSize = 4;
      letterSpacing = 15;
      dotSpacing = 3;
    }
    
    const values = { dotSize, letterSpacing, dotSpacing };
    return values;
  };

  const [showCake, setShowCake] = useState(false);
  const [showSpecialVideo, setShowSpecialVideo] = useState(false);
  const [showMatrixRain, setShowMatrixRain] = useState(false);
  const [showGifPhase, setShowGifPhase] = useState(false);
  const [showHeartPhase, setShowHeartPhase] = useState(false); // New state for heart animation
  const [showCatLovePhase, setShowCatLovePhase] = useState(false); // New state for cat love phase
  const [emergencyMode, setEmergencyMode] = useState(false); // Add emergency mode flag

  // Debug logging for GIF phase
  useEffect(() => {
    console.log("🎬 GIF Phase state changed:", showGifPhase);
  }, [showGifPhase]);

  // Handle word changes in the dot animation
  const handleWordChange = useCallback((word: string, index: number) => {
    console.log(`🎯 Word changed to: "${word}" at index: ${index}`);
    
    // Start matrix rain AFTER countdown "0" is displayed
    if (word === "0") {
      console.log("🎯 Countdown complete! Starting next phase...");
      
      // Start matrix rain AFTER countdown "0" is displayed
      console.log("🌧️ Starting Matrix Rain...");
      // Wait a bit after "0" appears, then start matrix rain
      setTimeout(() => {
        setShowMatrixRain(true);
      }, 1500); // Wait 1.5 seconds after "0" appears for dramatic effect
      
      // Start GIF phase automatically after countdown
    }
    
    // Change background 3 seconds before entering Phase 4
    if (word === "HAPPY") {
      console.log("🎨 Changing background for Phase 4...");
      // Add a class to change background
      setTimeout(() => {
        document.body.classList.add('phase4-background');
      }, 3000);
    }
    
    // Show GIF phase after "♥" is displayed (at the end)
    if (word === "♥") {
      console.log("🎬 Starting GIF phase...");
      // Wait 1 second after heart appears, then show GIF phase
      setTimeout(() => {
        setShowGifPhase(true);
        // Show heart animation after GIF phase completes (10s)
        setTimeout(() => {
          setShowGifPhase(false);
          setShowHeartPhase(true);
          // Show cake after heart animation completes (20s)
          setTimeout(() => {
            setShowHeartPhase(false);
            setShowCake(true);
            // Cake will stay until user confirms wish is finished
          }, 20000);
        }, 10000);
      }, 1000);
    }
  }, []);

  // Auto-start GIF phase after birthday message (as backup)
  useEffect(() => {
    // if (isMusicPlaying && !emergencyMode) { // Removed
    //   // Start GIF phase automatically after 15 seconds of music // Removed
    //   const gifTimer = setTimeout(() => { // Removed
    //     if (!showGifPhase) { // Removed
    //       console.log("🎬 Auto-starting GIF phase (backup)..."); // Removed
    //       setShowGifPhase(true); // Removed
    //       // Show cake after GIF phase completes (30 seconds total) // Removed
    //       setTimeout(() => { // Removed
    //         if (!emergencyMode) { // Removed
    //           setShowGifPhase(false); // Removed
    //           setShowCake(true); // Removed
    //         } // Removed
    //       }, 30000); // Removed
    //     } // Removed
    //   }, 15000); // Removed
      
    //   return () => clearTimeout(gifTimer); // Removed
    // } // Removed
  }, [showGifPhase, emergencyMode]);



  // Opening sequence logic
  useEffect(() => {
    if (!isLoading) {
      console.log('Opening sequence started, showFirstText:', openingSequence.showFirstText);
      // Start intro sequence - show first text for 12 seconds, then show second text
      const introTimer = setTimeout(() => {
        console.log('Hiding first text, showing second text');
        setOpeningSequence(prev => ({ ...prev, showFirstText: false, showSecondText: true }));
        
        // Wait for 12 seconds for second text, then show third text
        setTimeout(() => {
          setOpeningSequence(prev => ({ ...prev, showSecondText: false, showThirdText: true }));
          
          // Wait for 12 seconds for third text, then show fourth text
          setTimeout(() => {
            setOpeningSequence(prev => ({ ...prev, showThirdText: false, showFourthText: true }));
            
            // Wait for 8 seconds for fourth text, then go straight to main (countdown starts)
            setTimeout(() => {
              // Skip burst and go straight to main phase with countdown
              setOpeningSequence(prev => ({ 
                ...prev, 
                showFourthText: false,
                phase: 'main',
                backgroundOpacity: 1
              }));
              
              // Burst effect removed - going straight to main phase
            }, 8000); // Wait 8 seconds after showing fourth text
          }, 12000); // Wait 12 seconds after showing third text
        }, 12000); // Wait 12 seconds after showing second text
      }, 12000); // Show first text for 12 seconds
      
      return () => {
        clearTimeout(introTimer);
      };
    }
  }, [isLoading]);

  // Update screen size on mount and resize
  useEffect(() => {
    const updateScreenSize = () => {
      const newSize = {
        width: window.innerWidth,
        height: window.innerHeight
      };
      setScreenSize(newSize);
      setIsLoading(false);
    };

    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    
    // Fallback: ensure isLoading is set to false after a reasonable time
    const fallbackTimer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // 2 seconds fallback
    
    return () => {
      window.removeEventListener('resize', updateScreenSize);
      clearTimeout(fallbackTimer);
    };
  }, []);

  // Get default values for immediate rendering
  const defaultValues = {
    dotSize: 2, // Very small dots for mobile
    letterSpacing: 8, // Minimal spacing for mobile
    dotSpacing: 2 // Minimal dot spacing for mobile
  };

  // Calculate background color with transition
  const backgroundColor = useMemo(() => {
    if (openingSequence.phase === 'firstText') {
      return '#000000'; // Black background for first text
    }
    if (openingSequence.phase === 'secondText') {
      return '#000000'; // Black background for second text (phase 2)
    }
    if (openingSequence.phase === 'thirdText') {
      return '#000000'; // Black background for third text
    }
    if (openingSequence.phase === 'fourthText') {
      return '#000000'; // Black background for fourth text
    }
    if (openingSequence.phase === 'transition') {
      return `rgba(75, 0, 43, ${openingSequence.backgroundOpacity})`; // Transitioning background
    }
    return '#4B002B'; // Final background color
  }, [openingSequence.phase, openingSequence.backgroundOpacity]);

  return (
    <div 
      className="relative w-full h-screen overflow-hidden transition-colors duration-1000"
      style={{ backgroundColor }}
    >
        {/* Opening Sequence - Intro Text */}
      {/* Intro text removed as requested */}

      {/* Opening Sequence - Text Display */}
      {/* Text display removed as requested */}

      {/* Confetti Particles */}
      {/* Confetti removed as requested */}

      {/* Opening Sequence - Countdown */}
      {/* Countdown removed as requested */}

      {/* Countdown Confetti Bursts */}
      {/* Countdown confetti removed as requested */}

      {/* Opening Sequence - Glitch Effect */}
      {openingSequence.showBurst && (
        <div className="absolute inset-0 z-50">
          {/* Glitch overlay with horizontal lines */}
          <div 
            className="absolute inset-0"
            style={{
              background: `repeating-linear-gradient(
                0deg,
                transparent,
                transparent 2px,
                rgba(255, 255, 255, ${openingSequence.glitchIntensity * 0.3}) 2px,
                rgba(255, 255, 255, ${openingSequence.glitchIntensity * 0.3}) 4px
              )`,
              opacity: openingSequence.glitchIntensity,
              transform: `skew(${Math.sin(Date.now() * 0.01) * 2}deg)`,
              filter: `hue-rotate(${Math.sin(Date.now() * 0.02) * 30}deg) contrast(${1 + openingSequence.glitchIntensity * 0.5})`
            }}
          />
          
          {/* Random horizontal glitch lines */}
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="absolute w-full bg-white opacity-60"
              style={{
                height: '1px',
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 20 - 10}%`,
                width: `${100 + Math.random() * 20}%`,
                opacity: openingSequence.glitchIntensity * (0.3 + Math.random() * 0.7),
                transform: `translateX(${Math.sin(Date.now() * 0.01 + i) * 10}px)`,
                animation: `glitchLine ${0.1 + Math.random() * 0.2}s infinite`
              }}
            />
          ))}
          
          {/* Distortion effect */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 50% 50%, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%)',
              opacity: openingSequence.glitchIntensity * 0.5,
              transform: `scale(${1 + Math.sin(Date.now() * 0.015) * 0.05})`,
              filter: `blur(${openingSequence.glitchIntensity * 2}px)`
            }}
          />
        </div>
      )}

      {/* White Flash Effect */}
      {openingSequence.whiteFlash && (
        <div 
          className="absolute inset-0 z-50 bg-white"
          style={{
            animation: 'whiteFlash 0.15s ease-out'
          }}
        />
      )}

      {/* Sparkle Flash Effect */}
      {openingSequence.phase === 'sparkleFlash' && (
        <div className="absolute inset-0 z-50">
          {/* Quick sparkle overlay */}
          <div 
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${Math.random() * 100}% ${Math.random() * 100}%, rgba(255, 255, 255, ${openingSequence.glitchIntensity * 0.8}) 0%, transparent 50%)`,
              opacity: openingSequence.glitchIntensity,
              animation: 'sparkleFlash 0.8s ease-out'
            }}
          />
          
          {/* Multiple sparkle points */}
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-white rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                opacity: openingSequence.glitchIntensity * (0.5 + Math.random() * 0.5),
                transform: `scale(${openingSequence.glitchIntensity * 2})`,
                animation: `sparklePoint ${0.3 + Math.random() * 0.5}s ease-out infinite`,
                animationDelay: `${Math.random() * 0.5}s`
              }}
            />
          ))}
          
          {/* Glitch lines during sparkle */}
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="absolute w-full bg-white opacity-40"
              style={{
                height: '1px',
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 20 - 10}%`,
                width: `${100 + Math.random() * 20}%`,
                opacity: openingSequence.glitchIntensity * 0.4,
                transform: `translateX(${Math.sin(Date.now() * 0.02 + i) * 15}px)`,
                animation: `glitchLine ${0.1 + Math.random() * 0.2}s infinite`
              }}
            />
          ))}
        </div>
      )}

      {/* Fallback DotAnimation - Show during opening sequence for birthday words */}
      {/* Fallback DotAnimation removed as requested */}

      {/* Magical Squares Animation */}
      {/* Magical Squares Animation removed as requested */}

      

              {/* First Text Formation from Squares */}
        {openingSequence.showFirstText && (
          <div className="absolute inset-0 flex items-center justify-center z-50">
            <TypingText
              text="Where are we…?"
              className="text-5xl md:text-6xl font-normal text-white opacity-90"
              speed={150}
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
            />
          </div>
        )}

              {/* Second Text Formation from Squares */}
        {openingSequence.showSecondText && (
          <div className="absolute inset-0 flex items-center justify-center z-40">
            <TypingText
              text="I think Somewhere only our hearts can take us…"
              className="text-4xl md:text-5xl font-normal text-white opacity-90"
              speed={100}
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
            />
          </div>
        )}

              {/* Third Text Formation */}
        {openingSequence.showThirdText && (
          <div className="absolute inset-0 flex items-center justify-center z-40">
            <TypingText
              text="A place where every moment feels like a memory we've made together…"
              className="text-3xl md:text-4xl font-normal text-white opacity-90"
              speed={80}
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
            />
          </div>
        )}

              {/* Fourth Text Formation */}
        {openingSequence.showFourthText && (
          <div className="absolute inset-0 flex items-center justify-center z-40">
            <TypingText
              text="And today, this place exists to celebrate you."
              className="text-4xl md:text-5xl font-normal text-white opacity-90"
              speed={120}
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}
            />
          </div>
        )}

      {/* Main Animation - Only show after opening sequence */}
      {openingSequence.phase === 'main' && (
        <>
          {/* Matrix Rain - Only show after countdown "0" */}
          {showMatrixRain && (
            <div className="absolute inset-0 z-5">
              <MatrixRain
                fontSize={32}
                speed={40}
              />
            </div>
          )}

          {/* Subtle Music Indicator */}
          
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
            {!isLoading ? (
              <DotAnimation
                key={`birthday-countdown-${openingSequence.phase}`}
                words={customWords}
                dotSize={screenSize.width > 0 ? calculateResponsiveValues().dotSize : defaultValues.dotSize}
                letterSpacing={screenSize.width > 0 ? calculateResponsiveValues().letterSpacing : defaultValues.letterSpacing}
                dotSpacing={screenSize.width > 0 ? calculateResponsiveValues().dotSpacing : defaultValues.dotSpacing}
                wordTransitionDelay={3000} // 3 seconds per word
                transitionDuration={2000} // 2 seconds for transitions
                scaleInDuration={1000} // 1 second for scale-in
                dotsPerPosition={1} // Single dot per position
                onWordChange={handleWordChange}
              />
            ) : (
              <div className="text-white text-2xl">
                Loading...
              </div>
            )}
          </div>
          
          {/* Phase 4: GIF Phase */}
          {showGifPhase && (
            <GifPhase />
          )}
          
          {/* Phase 5: Heart Animation Phase */}
          {showHeartPhase && (
            <HeartPhase />
          )}

          {/* Phase 6: Cat Love Phase */}
          {showCatLovePhase && (
            <CatLovePhase />
          )}
          
          {/* Phase 6: Birthday Cake */}
          {/* Animated Cake component */}
          <AnimatedCake 
            isVisible={showCake} 
            onWishFinished={() => {
              console.log('🎬 onWishFinished called, showing cat love phase...');
              setShowCake(false);
              setShowCatLovePhase(true);
              // Auto-advance after 3 seconds
              setTimeout(() => {
                setShowCatLovePhase(false);
                setShowSpecialVideo(true);
                console.log('🎬 Video state set to true');
              }, 3000);
            }}
          />
          
          {/* Special Birthday Video - Background */}
          {showSpecialVideo && (
            <div className="absolute inset-0 z-10">
              <video
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
              >
                <source src="/special-birthday-video.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          )}
          
          {/* Cake Phase Background - Black with Pink Hearts */}
          {showCake && (
            <div className="fixed inset-0 z-10 bg-black">
              
              {/* Animated Pink Hearts Background */}
              <div className="absolute inset-0 overflow-hidden">
                {Array.from({ length: 50 }, (_, i) => {
                  const heartSymbols = ['♥', '💖', '💕', '💗', '💓'];
                  const heartColors = ['text-pink-400', 'text-pink-300', 'text-pink-500', 'text-rose-400', 'text-rose-300'];
                  const randomSymbol = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
                  const randomColor = heartColors[Math.floor(Math.random() * heartColors.length)];
                  const animationType = Math.random() > 0.5 ? 'animate-bounce' : 'animate-pulse';
                  
                  return (
                    <div
                      key={i}
                      className={`absolute ${randomColor} ${animationType}`}
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        fontSize: `${Math.random() * 15 + 8}px`,
                        animationDelay: `${Math.random() * 4}s`,
                        animationDuration: `${Math.random() * 2 + 1.5}s`,
                        textShadow: '0 0 8px rgba(236, 72, 153, 0.6)',
                        transform: `rotate(${Math.random() * 360}deg)`
                      }}
                    >
                      {randomSymbol}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          

          
          {/* CSS Animations */}
          <style jsx>{`
            @keyframes introFadeIn {
              0% {
                opacity: 0;
                transform: translateY(20px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes waitingFadeIn {
              0% {
                opacity: 0;
                transform: translateY(20px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes glitchLine {
              0%, 100% {
                opacity: 0;
                transform: translateX(0);
              }
              50% {
                opacity: 1;
                transform: translateX(${Math.random() * 20 - 10}px);
              }
            }
            
            @keyframes whiteFlash {
              0% {
                opacity: 0;
              }
              50% {
                opacity: 1;
              }
              100% {
                opacity: 0;
              }
            }

            @keyframes goldenShimmer {
              0% {
                background-position: 0% 50%;
              }
              50% {
                background-position: 100% 50%;
              }
              100% {
                background-position: 0% 50%;
              }
            }

            @keyframes questionFadeIn {
              0% {
                opacity: 0;
                transform: translateY(20px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }

            @keyframes pinkGoldSparkle {
              0% {
                filter: hue-rotate(0deg) contrast(1);
              }
              50% {
                filter: hue-rotate(10deg) contrast(1.1);
              }
              100% {
                filter: hue-rotate(0deg) contrast(1);
              }
            }

            @keyframes bouncyFont {
              0%, 100% {
                transform: translateY(0);
              }
              50% {
                transform: translateY(-10px);
              }
            }
            
            @keyframes squareFloat {
              0%, 100% {
                transform: translateY(0) rotate(0deg);
                opacity: 0.8;
              }
              50% {
                transform: translateY(-20px) rotate(180deg);
                opacity: 1;
              }
            }
            
            @keyframes squareToText {
              0% {
                transform: scale(1) rotate(0deg);
                opacity: 0.8;
              }
              50% {
                transform: scale(1.2) rotate(180deg);
                opacity: 1;
              }
              100% {
                transform: scale(1) rotate(360deg);
                opacity: 0.9;
              }
            }
            
            @keyframes textFormationFadeIn {
              0% {
                opacity: 0;
                transform: scale(0.8);
              }
              100% {
                opacity: 1;
                transform: scale(1);
              }
            }
            
            @keyframes smoothTextAppear {
              0% {
                opacity: 0;
                transform: translateY(20px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes sparkleFlash {
              0% {
                opacity: 0;
                transform: scale(0.5);
              }
              50% {
                opacity: 1;
                transform: scale(1.2);
              }
              100% {
                opacity: 0;
                transform: scale(1);
              }
            }
            
            @keyframes sparklePoint {
              0% {
                opacity: 0;
                transform: scale(0) rotate(0deg);
              }
              50% {
                opacity: 1;
                transform: scale(1.5) rotate(180deg);
              }
              100% {
                opacity: 0;
                transform: scale(0) rotate(360deg);
              }
            }
            
            @keyframes whiteTextGlow {
              0%, 100% {
                text-shadow: 0 0 30px rgba(255, 255, 255, 0.8), 0 0 60px rgba(255, 255, 255, 0.6), 0 0 90px rgba(255, 255, 255, 0.4);
              }
              50% {
                text-shadow: 0 0 40px rgba(255, 255, 255, 1), 0 0 80px rgba(255, 255, 255, 0.8), 0 0 120px rgba(255, 255, 255, 0.6);
              }
            }
            
            @keyframes textFloat {
              0%, 100% {
                transform: translateY(0) scale(1);
              }
              50% {
                transform: translateY(-10px) scale(1.05);
              }
            }

            @keyframes smoothTextAppear {
              0% {
                opacity: 0;
                transform: translateY(20px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes fadeIn {
              0% {
                opacity: 0;
                transform: scale(0.9);
              }
              100% {
                opacity: 1;
                transform: scale(1);
              }
            }
          `}</style>
        </>
      )}

      {/* Text Formation from Squares */}
      {/* Text formation removed as requested */}

    </div>
  );
}
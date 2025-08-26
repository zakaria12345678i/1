'use client';

import React, { useState, useEffect } from 'react';

interface TypingTextProps {
  texts?: string[];
  text?: string;
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
  loop?: boolean;
  pauseDuration?: number;
  showCursor?: boolean;
  cursor?: string;
  cursorClassName?: string;
  onComplete?: () => void;
}

export const TypingText: React.FC<TypingTextProps> = ({
  texts = [],
  text = '',
  speed = 100,
  className = '',
  style = {},
  loop = false,
  pauseDuration = 1500,
  showCursor = true,
  cursor = '|',
  cursorClassName = '',
  onComplete
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Use texts array if provided, otherwise use single text
  const textToType = texts.length > 0 ? texts[currentTextIndex] : text;

  useEffect(() => {
    if (isPaused) return;

    if (currentIndex < textToType.length) {
      const timer = setTimeout(() => {
        setDisplayedText(prev => prev + textToType[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);

      return () => clearTimeout(timer);
    } else {
      setIsTyping(false);
      
      // Pause before next text or completion
      if (texts.length > 0 && loop) {
        setTimeout(() => {
          // Move to next text
          setCurrentTextIndex(prev => (prev + 1) % texts.length);
          setCurrentIndex(0);
          setDisplayedText('');
          setIsTyping(true);
          setIsPaused(false);
        }, pauseDuration);
      } else if (texts.length > 0 && currentTextIndex < texts.length - 1) {
        // Move to next text without looping
        setTimeout(() => {
          setCurrentTextIndex(prev => prev + 1);
          setCurrentIndex(0);
          setDisplayedText('');
          setIsTyping(true);
          setIsPaused(false);
        }, pauseDuration);
      } else {
        // All texts completed
        if (onComplete) {
          onComplete();
        }
      }
    }
  }, [currentIndex, textToType, speed, onComplete, texts, loop, pauseDuration, currentTextIndex, isPaused]);

  return (
    <div className={`typing-text ${className}`} style={style}>
      <span className="text-content">
        {displayedText}
        {isTyping && showCursor && (
          <span className={`typing-cursor ${cursorClassName}`}>
            {cursor}
          </span>
        )}
      </span>
      
      <style jsx>{`
        .typing-text {
          display: inline-block;
        }
        
        .text-content {
          white-space: pre-wrap;
          word-break: break-word;
        }
        
        .typing-cursor {
          color: #ffffff;
          font-weight: bold;
          animation: blink 1s infinite;
        }
        
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

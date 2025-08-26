import { useRef, useCallback, useEffect } from 'react';

interface UseWordTransitionsOptions {
  words: string[];
  wordTransitionDelay: number;
  onWordChange?: (word: string, index: number) => void;
}

export function useWordTransitions(options: UseWordTransitionsOptions) {
  const { words, wordTransitionDelay, onWordChange } = options;
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentWordIndexRef = useRef<number>(0);

  const startWordTransitions = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      // Check if we've reached the last word
      if (currentWordIndexRef.current >= words.length - 1) {
        console.log("🎯 Animation complete, stopping word transitions");
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        return;
      }
      
      // Move to next word
      currentWordIndexRef.current++;
      const newWord = words[currentWordIndexRef.current];
      
      // Call the callback when word changes
      if (onWordChange) {
        onWordChange(newWord, currentWordIndexRef.current);
      }
      
      console.log(`Word transition to: ${newWord} (${currentWordIndexRef.current + 1}/${words.length})`);
    }, wordTransitionDelay);
  }, [words, wordTransitionDelay, onWordChange]);

  const stopWordTransitions = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const resetWordIndex = useCallback(() => {
    currentWordIndexRef.current = 0;
  }, []);

  const getCurrentWordIndex = useCallback(() => {
    return currentWordIndexRef.current;
  }, []);

  const getCurrentWord = useCallback(() => {
    return words[currentWordIndexRef.current];
  }, [words]);

  const isComplete = useCallback(() => {
    return currentWordIndexRef.current >= words.length - 1;
  }, [words]);

  // Start transitions on mount
  useEffect(() => {
    startWordTransitions();
    
    return () => {
      stopWordTransitions();
    };
  }, [startWordTransitions, stopWordTransitions]);

  return {
    currentWordIndex: currentWordIndexRef.current,
    currentWordIndexRef,
    startWordTransitions,
    stopWordTransitions,
    resetWordIndex,
    getCurrentWordIndex,
    getCurrentWord,
    isComplete
  };
}

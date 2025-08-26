"use client";

import { useState, useEffect } from "react";
import { patternGenerator, mergePatterns, FALLBACK_PATTERNS } from "@/components/DotAnimation/patternGenerator";

export default function PatternGeneratorDemo() {
  const [patterns, setPatterns] = useState<Record<string, number[][]>>({});
  const [testWords, setTestWords] = useState<string[]>(["3", "2", "1", "HAPPY", "BIRTHDAY", "TO", "U", "AYA", "♥"]);
  const [customInput, setCustomInput] = useState<string>("");
  const [generatedPatterns, setGeneratedPatterns] = useState<Record<string, number[][]>>({});

  useEffect(() => {
    // Only run on client side
    if (typeof window !== 'undefined') {
      // Generate patterns for the test words
      const generated = patternGenerator.generatePatterns(testWords);
      const merged = mergePatterns(generated, FALLBACK_PATTERNS);
      setGeneratedPatterns(merged);
    }
  }, [testWords]);

  const handleGeneratePatterns = () => {
    if (customInput.trim()) {
      const words = customInput.split(',').map(w => w.trim()).filter(w => w);
      const generated = patternGenerator.generatePatterns(words);
      const merged = mergePatterns(generated, FALLBACK_PATTERNS);
      setGeneratedPatterns(merged);
      setTestWords(words);
    }
  };

  const renderPattern = (char: string, pattern: number[][]) => {
    return (
      <div key={char} className="mb-6 p-4 border rounded-lg bg-gray-900">
        <h3 className="text-xl font-bold mb-2 text-center text-white">Character: "{char}"</h3>
        <div className="flex justify-center mb-4">
          <div className="text-4xl font-bold text-pink-400">{char}</div>
        </div>
        <div className="flex justify-center">
          <div className="grid grid-cols-5 gap-1">
            {pattern.map((row, rowIndex) => 
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`w-6 h-6 rounded-full border ${
                    cell === 1 
                      ? 'bg-pink-400 border-pink-300' 
                      : 'bg-gray-700 border-gray-600'
                  }`}
                  title={`Row ${rowIndex}, Col ${colIndex}: ${cell === 1 ? 'Dot' : 'Empty'}`}
                />
              ))
            )}
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-400 text-center">
          {pattern.flat().filter(cell => cell === 1).length} dots
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-800 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-pink-400">
          🎨 Dynamic Pattern Generator Demo
        </h1>
        
        <div className="mb-8 p-6 bg-gray-700 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Test Custom Words</h2>
          <div className="flex gap-4 mb-4">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Enter words separated by commas (e.g., HELLO, WORLD, 123)"
              className="flex-1 px-4 py-2 bg-gray-600 border border-gray-500 rounded text-white placeholder-gray-400"
            />
            <button
              onClick={handleGeneratePatterns}
              className="px-6 py-2 bg-pink-600 hover:bg-pink-700 rounded font-semibold transition-colors"
            >
              Generate Patterns
            </button>
          </div>
          <p className="text-sm text-gray-300">
            Try: HELLO, WORLD, 123, A, B, C, ♥, ★, or any Unicode character!
          </p>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Current Test Words</h2>
          <div className="flex flex-wrap gap-2">
            {testWords.map((word, index) => (
              <span key={index} className="px-3 py-1 bg-pink-600 rounded-full text-sm">
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Generated Patterns</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(generatedPatterns).map(([char, pattern]) => 
              renderPattern(char, pattern)
            )}
          </div>
        </div>

        <div className="p-6 bg-gray-700 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">How It Works</h2>
          <div className="space-y-4 text-gray-300">
            <p>
              <strong>1. Text Analysis:</strong> The system analyzes your input words and extracts unique characters.
            </p>
            <p>
              <strong>2. Canvas Rendering:</strong> Each character is drawn on an off-screen canvas using the same font as your animation.
            </p>
            <p>
              <strong>3. Pixel Analysis:</strong> The system scans the rendered text pixel by pixel to detect character boundaries.
            </p>
            <p>
              <strong>4. Grid Conversion:</strong> Pixels are mapped to a 5×7 binary grid where 1 = dot position, 0 = empty.
            </p>
            <p>
              <strong>5. Pattern Output:</strong> The generated patterns are identical to your manual constants.ts format.
            </p>
            <p>
              <strong>6. Seamless Integration:</strong> Your existing DotAnimation code works unchanged - just replace the static patterns!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


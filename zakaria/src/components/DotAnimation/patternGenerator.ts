// Dynamic Pattern Generator for DotAnimation
// Converts any text into 5x7 binary grids automatically

interface PatternGrid {
  [char: string]: number[][];
}

export class DynamicPatternGenerator {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private patterns: PatternGrid = {};
  
  constructor() {
    // Only initialize canvas on client side
    if (typeof window !== 'undefined') {
      this.initializeCanvas();
    }
  }

  private initializeCanvas() {
    // Create off-screen canvas for text analysis
    this.canvas = document.createElement('canvas');
    this.canvas.width = 100;
    this.canvas.height = 140;
    this.ctx = this.canvas.getContext('2d')!;
    
    // Set up canvas for consistent text rendering
    this.ctx.textBaseline = 'top';
    this.ctx.textAlign = 'center';
  }

  /**
   * Generate patterns for an array of words
   */
  generatePatterns(words: string[]): PatternGrid {
    this.patterns = {};
    
    // Get unique characters from all words
    const uniqueChars = new Set<string>();
    words.forEach(word => {
      for (const char of word) {
        uniqueChars.add(char);
      }
    });

    // Generate pattern for each unique character
    uniqueChars.forEach(char => {
      this.patterns[char] = this.generateCharacterPattern(char);
    });

    console.log('🎨 Generated patterns for:', Array.from(uniqueChars));
    return this.patterns;
  }

  /**
   * Generate a 5x7 binary grid for a single character
   */
  private generateCharacterPattern(char: string): number[][] {
    // Check if canvas is initialized
    if (!this.canvas || !this.ctx) {
      this.initializeCanvas();
    }
    
    if (!this.canvas || !this.ctx) {
      // Fallback to empty pattern if canvas creation fails
      return Array(7).fill(null).map(() => Array(5).fill(0));
    }
    
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Set font properties to match your current letter appearance
    const fontSize = 80;
    this.ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    this.ctx.fillStyle = 'white';
    
    // Center the character
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    
    // Draw the character
    this.ctx.fillText(char, centerX, centerY);
    
    // Get image data for analysis
    const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    const data = imageData.data;
    
    // Convert to 5x7 binary grid
    return this.convertToBinaryGrid(data, imageData.width, imageData.height);
  }

  /**
   * Convert canvas pixel data to 5x7 binary grid
   */
  private convertToBinaryGrid(data: Uint8ClampedArray, width: number, height: number): number[][] {
    const grid: number[][] = [];
    const gridWidth = 5;
    const gridHeight = 7;
    
    // Calculate the bounding box of the character
    const bounds = this.findCharacterBounds(data, width, height);
    
    // Create 5x7 grid
    for (let row = 0; row < gridHeight; row++) {
      grid[row] = [];
      for (let col = 0; col < gridWidth; col++) {
        // Map grid position to canvas pixels
        const pixelX = Math.floor(bounds.minX + (col / gridWidth) * (bounds.maxX - bounds.minX));
        const pixelY = Math.floor(bounds.minY + (row / gridHeight) * (bounds.maxY - bounds.minY));
        
        // Check if pixel is part of the character
        const isDot = this.isPixelPartOfCharacter(data, width, pixelX, pixelY);
        grid[row][col] = isDot ? 1 : 0;
      }
    }
    
    return grid;
  }

  /**
   * Find the bounding box of the character in the canvas
   */
  private findCharacterBounds(data: Uint8ClampedArray, width: number, height: number): {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  } {
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = (y * width + x) * 4;
        const alpha = data[index + 3]; // Alpha channel
        
        if (alpha > 128) { // If pixel is visible
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }
    
    // Ensure minimum bounds
    minX = Math.max(0, minX - 5);
    minY = Math.max(0, minY - 5);
    maxX = Math.min(width - 1, maxX + 5);
    maxY = Math.min(height - 1, maxY + 5);
    
    return { minX, minY, maxX, maxY };
  }

  /**
   * Check if a pixel is part of the character
   */
  private isPixelPartOfCharacter(data: Uint8ClampedArray, width: number, x: number, y: number): boolean {
    if (!this.canvas || x < 0 || y < 0 || x >= this.canvas.width || y >= this.canvas.height) {
      return false;
    }
    
    const index = (y * width + x) * 4;
    const alpha = data[index + 3];
    
    // Check if pixel is visible (alpha > threshold)
    return alpha > 128;
  }

  /**
   * Optimize the grid to ensure good dot distribution
   */
  private optimizeGrid(grid: number[][]): number[][] {
    // Ensure at least some dots in each row/column for visibility
    for (let row = 0; row < grid.length; row++) {
      if (grid[row].every(cell => cell === 0)) {
        // Add a dot in the middle of empty rows
        const middleCol = Math.floor(grid[row].length / 2);
        grid[row][middleCol] = 1;
      }
    }
    
    return grid;
  }

  /**
   * Get the generated patterns
   */
  getPatterns(): PatternGrid {
    return this.patterns;
  }

  /**
   * Get pattern for a specific character
   */
  getPattern(char: string): number[][] | undefined {
    return this.patterns[char];
  }

  /**
   * Check if a character has a generated pattern
   */
  hasPattern(char: string): boolean {
    return char in this.patterns;
  }
}

// Export a singleton instance
export const patternGenerator = new DynamicPatternGenerator();

// Fallback patterns for special characters that might not render well
export const FALLBACK_PATTERNS: PatternGrid = {
  '♥': [
    [0, 1, 1, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
  ],
  '❤️': [
    [0, 1, 1, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
  ]
};

// Helper function to merge generated patterns with fallbacks
export function mergePatterns(generated: PatternGrid, fallbacks: PatternGrid = FALLBACK_PATTERNS): PatternGrid {
  return { ...fallbacks, ...generated };
}


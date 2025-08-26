interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsage?: number;
  timestamp: number;
}

class PerformanceMonitor {
  private frameCount = 0;
  private lastTime = performance.now();
  private frameTimes: number[] = [];
  private maxFrameTimeHistory = 60; // Keep last 60 frames

  update(): PerformanceMetrics {
    const currentTime = performance.now();
    const frameTime = currentTime - this.lastTime;
    
    this.frameCount++;
    this.frameTimes.push(frameTime);
    
    // Keep only the last N frame times
    if (this.frameTimes.length > this.maxFrameTimeHistory) {
      this.frameTimes.shift();
    }
    
    // Calculate average FPS over the last N frames
    const averageFrameTime = this.frameTimes.reduce((sum, time) => sum + time, 0) / this.frameTimes.length;
    const fps = Math.round(1000 / averageFrameTime);
    
    this.lastTime = currentTime;
    
    return {
      fps,
      frameTime: Math.round(frameTime * 100) / 100,
      timestamp: currentTime
    };
  }

  getAverageFPS(): number {
    if (this.frameTimes.length === 0) return 0;
    const averageFrameTime = this.frameTimes.reduce((sum, time) => sum + time, 0) / this.frameTimes.length;
    return Math.round(1000 / averageFrameTime);
  }

  getMinMaxFPS(): { min: number; max: number } {
    if (this.frameTimes.length === 0) return { min: 0, max: 0 };
    
    const fpsValues = this.frameTimes.map(time => 1000 / time);
    return {
      min: Math.round(Math.min(...fpsValues)),
      max: Math.round(Math.max(...fpsValues))
    };
  }

  reset(): void {
    this.frameCount = 0;
    this.frameTimes = [];
    this.lastTime = performance.now();
  }

  logMetrics(componentName: string): void {
    const metrics = this.update();
    const { min, max } = this.getMinMaxFPS();
    
    console.log(`🎯 ${componentName} Performance:`, {
      currentFPS: metrics.fps,
      frameTime: `${metrics.frameTime}ms`,
      averageFPS: this.getAverageFPS(),
      fpsRange: `${min}-${max}`,
      frameCount: this.frameCount
    });
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Export the class for custom instances
export { PerformanceMonitor };

// Utility function for performance logging
export function logPerformance(componentName: string, callback: () => void): void {
  const startTime = performance.now();
  callback();
  const endTime = performance.now();
  
  console.log(`⚡ ${componentName} execution time: ${Math.round((endTime - startTime) * 100) / 100}ms`);
}


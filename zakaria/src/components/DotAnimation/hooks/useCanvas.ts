import { useEffect, useRef, useCallback } from 'react';

interface UseCanvasOptions {
  enableHardwareAcceleration?: boolean;
  enableDPR?: boolean;
}

interface CanvasContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  dpr: number;
  visualWidth: number;
  visualHeight: number;
}

export function useCanvas(options: UseCanvasOptions = {}): {
  context: CanvasContext | null;
  canvasRef: React.RefObject<HTMLCanvasElement>;
} {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasContext | null>(null);
  
  const {
    enableHardwareAcceleration = true,
    enableDPR = true
  } = options;

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Performance optimization: Enable hardware acceleration
    if (enableHardwareAcceleration) {
      ctx.imageSmoothingEnabled = false;
    }

    // Set canvas size with proper DPR handling
    const dpr = enableDPR ? (window.devicePixelRatio || 1) : 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    
    if (enableDPR) {
      ctx.scale(dpr, dpr);
    }

    const visualWidth = canvas.width / dpr;
    const visualHeight = canvas.height / dpr;

    contextRef.current = {
      canvas,
      ctx,
      dpr,
      visualWidth,
      visualHeight
    };

    console.log(`Canvas resized: ${canvas.width}x${canvas.height}, DPR: ${dpr}, Visual: ${visualWidth}x${visualHeight}`);
  }, [enableHardwareAcceleration, enableDPR]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    
    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [resizeCanvas]);

  return {
    context: contextRef.current,
    canvasRef: canvasRef as React.RefObject<HTMLCanvasElement>
  };
}

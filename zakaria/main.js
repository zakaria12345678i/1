// Configuration
const GIF_DURATION_MS = 2300; // 2.3 seconds, configurable
const FADE_OUT_DURATION = 800; // 0.8 seconds for smooth fade out
const FADE_IN_DURATION = 1000; // 1 second for smooth fade in

// DOM Elements
const gifContainer = document.getElementById('gif-container');
const heartGif = document.getElementById('heart-gif');
const heartCanvas = document.getElementById('heart-canvas');

// Animation instance
let heartAnimation = null;

// State management
let isGifPlaying = true;
let isTransitioning = false;

// Initialize the page
function init() {
    console.log('🎬 Starting GIF phase...');
    
    // Preload the GIF
    preloadGif();
    
    // Start the GIF timer
    startGifTimer();
    
    // Add loading state
    heartGif.classList.add('loading');
}

// Preload the GIF to ensure smooth playback
function preloadGif() {
    heartGif.onload = () => {
        console.log('✅ GIF loaded successfully');
        heartGif.classList.remove('loading');
    };
    
    heartGif.onerror = () => {
        console.error('❌ Failed to load GIF');
        heartGif.classList.add('error');
        // Fallback: start heart animation immediately
        setTimeout(startHeartAnimation, 1000);
    };
}

// Start the GIF timer
function startGifTimer() {
    console.log(`⏰ GIF will play for ${GIF_DURATION_MS}ms`);
    
    setTimeout(() => {
        if (isGifPlaying && !isTransitioning) {
            console.log('🎬 GIF phase complete, starting transition...');
            startTransition();
        }
    }, GIF_DURATION_MS);
}

// Start the transition from GIF to heart animation
function startTransition() {
    if (isTransitioning) return;
    
    isTransitioning = true;
    console.log('🔄 Starting transition...');
    
    // Fade out the GIF
    gifContainer.classList.add('fade-out');
    
    // Wait for fade out to complete, then start heart animation
    setTimeout(() => {
        console.log('💕 Starting heart animation...');
        startHeartAnimation();
    }, FADE_OUT_DURATION);
}

// Start the heart particle animation
function startHeartAnimation() {
    console.log('💖 Initializing heart animation...');
    
    // Hide GIF container completely
    gifContainer.style.display = 'none';
    
    // Show and fade in the canvas
    heartCanvas.style.display = 'block';
    
    // Small delay to ensure smooth transition
    setTimeout(() => {
        heartCanvas.classList.add('fade-in');
        
        // Initialize heart animation
        if (!heartAnimation) {
            heartAnimation = new HeartAnimation(heartCanvas);
        }
        
        console.log('✨ Heart animation is now running!');
    }, 100);
}

// Handle window resize
window.addEventListener('resize', () => {
    if (heartAnimation) {
        heartAnimation.resize();
    }
});

// Handle page visibility changes (pause animation when tab is hidden)
document.addEventListener('visibilitychange', () => {
    if (heartAnimation) {
        if (document.hidden) {
            heartAnimation.stop();
        } else {
            heartAnimation.start();
        }
    }
});

// Error handling for GIF
heartGif.addEventListener('error', () => {
    console.error('❌ GIF failed to load, starting heart animation...');
    setTimeout(startHeartAnimation, 1000);
});

// Start everything when the page loads
document.addEventListener('DOMContentLoaded', init);

// Fallback: if DOMContentLoaded doesn't fire, start anyway
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for potential external use
window.HeartAnimationController = {
    startGifTimer,
    startTransition,
    startHeartAnimation,
    setGifDuration: (duration) => {
        GIF_DURATION_MS = duration;
        console.log(`⏰ GIF duration updated to ${duration}ms`);
    }
};


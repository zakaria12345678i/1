class HeartAnimation {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.time = 0;
        
        this.init();
    }
    
    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.createParticles();
        this.animate();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
    }
    
    createParticles() {
        this.particles = [];
        const particleCount = 200;
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const t = angle;
            
            // Parametric heart equation
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
            
            // Scale and position
            const scale = 8;
            const posX = this.centerX + x * scale;
            const posY = this.centerY + y * scale;
            
            this.particles.push({
                x: posX,
                y: posY,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                size: Math.random() * 3 + 1,
                life: 1,
                maxLife: Math.random() * 0.5 + 0.5,
                color: this.getRandomPinkColor(),
                originalX: posX,
                originalY: posY
            });
        }
    }
    
    getRandomPinkColor() {
        const pinks = [
            '#FF69B4', // Hot Pink
            '#FF1493', // Deep Pink
            '#FFB6C1', // Light Pink
            '#FFC0CB', // Pink
            '#FF69B4', // Hot Pink
            '#FF1493', // Deep Pink
            '#FFB6C1', // Light Pink
            '#FFC0CB'  // Pink
        ];
        return pinks[Math.floor(Math.random() * pinks.length)];
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.time += 0.02;
        
        // Update and draw particles
        this.particles.forEach((particle, index) => {
            // Oscillate around original position
            const oscillation = Math.sin(this.time + index * 0.1) * 2;
            particle.x = particle.originalX + oscillation + particle.vx;
            particle.y = particle.originalY + oscillation + particle.vy;
            
            // Update life
            particle.life -= 0.005;
            if (particle.life <= 0) {
                particle.life = particle.maxLife;
                particle.x = particle.originalX;
                particle.y = particle.originalY;
            }
            
            // Draw particle
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = 10;
            
            // Create gradient for each particle
            const gradient = this.ctx.createRadialGradient(
                particle.x, particle.y, 0,
                particle.x, particle.y, particle.size
            );
            gradient.addColorStop(0, particle.color);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Add floating hearts
        this.drawFloatingHearts();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    drawFloatingHearts() {
        const heartCount = 5;
        for (let i = 0; i < heartCount; i++) {
            const x = this.centerX + Math.sin(this.time * 0.5 + i) * 200;
            const y = this.centerY + Math.cos(this.time * 0.3 + i) * 150;
            const size = Math.sin(this.time + i) * 10 + 20;
            const opacity = Math.sin(this.time * 0.8 + i) * 0.3 + 0.7;
            
            this.ctx.save();
            this.ctx.globalAlpha = opacity;
            this.ctx.fillStyle = '#FF69B4';
            this.ctx.font = `${size}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('♥', x, y);
            this.ctx.restore();
        }
    }
    
    start() {
        if (!this.animationId) {
            this.animate();
        }
    }
    
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    destroy() {
        this.stop();
        window.removeEventListener('resize', () => this.resize());
    }
}


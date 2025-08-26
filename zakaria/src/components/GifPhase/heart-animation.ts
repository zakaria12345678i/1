export class HeartAnimation {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[];
  private firstActive: number = 0;
  private firstFree: number = 0;
  private time: number = 0;
  private animationId: number | null = null;
  private image: HTMLImageElement;

  private settings = {
    particles: {
      length: 500,
      duration: 2,
      velocity: 100,
      effect: -0.75,
      size: 30,
    },
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.particles = [];
    this.image = new Image();
    
    // Initialize particle pool
    for (let i = 0; i < this.settings.particles.length; i++) {
      this.particles[i] = new Particle();
    }
    
    // Create particle image
    this.createParticleImage();
    
    // Set canvas size
    this.resize();
    
    // Start animation
    this.start();
  }

  private createParticleImage() {
    const dummyCanvas = document.createElement('canvas');
    const dummyCtx = dummyCanvas.getContext('2d')!;
    dummyCanvas.width = this.settings.particles.size;
    dummyCanvas.height = this.settings.particles.size;
    
    // Helper function to create the path
    const to = (t: number) => {
      const point = this.pointOnHeart(t);
      point.x = this.settings.particles.size / 2 + (point.x * this.settings.particles.size) / 350;
      point.y = this.settings.particles.size / 2 - (point.y * this.settings.particles.size) / 350;
      return point;
    };
    
    // Create the path
    dummyCtx.beginPath();
    let t = -Math.PI;
    let point = to(t);
    dummyCtx.moveTo(point.x, point.y);
    while (t < Math.PI) {
      t += 0.01; // baby steps!
      point = to(t);
      dummyCtx.lineTo(point.x, point.y);
    }
    dummyCtx.closePath();
    
    // Create the fill
    dummyCtx.fillStyle = "#ea80b0";
    dummyCtx.fill();
    
    // Create the image
    this.image.src = dummyCanvas.toDataURL();
  }

  private pointOnHeart(t: number): Point {
    return new Point(
      160 * Math.pow(Math.sin(t), 3),
      130 * Math.cos(t) - 50 * Math.cos(2 * t) - 20 * Math.cos(3 * t) - 10 * Math.cos(4 * t) + 25
    );
  }

  private addParticle(x: number, y: number, dx: number, dy: number) {
    this.particles[this.firstFree].initialize(x, y, dx, dy);
    
    // Handle circular queue
    this.firstFree++;
    if (this.firstFree == this.particles.length) this.firstFree = 0;
    if (this.firstActive == this.firstFree) this.firstActive++;
    if (this.firstActive == this.particles.length) this.firstActive = 0;
  }

  private updateParticles(deltaTime: number) {
    let i;
    
    // Update active particles
    if (this.firstActive < this.firstFree) {
      for (i = this.firstActive; i < this.firstFree; i++) {
        this.particles[i].update(deltaTime);
      }
    }
    if (this.firstFree < this.firstActive) {
      for (i = this.firstActive; i < this.particles.length; i++) {
        this.particles[i].update(deltaTime);
      }
      for (i = 0; i < this.firstFree; i++) {
        this.particles[i].update(deltaTime);
      }
    }
    
    // Remove inactive particles
    while (this.particles[this.firstActive].age >= this.settings.particles.duration && this.firstActive != this.firstFree) {
      this.firstActive++;
      if (this.firstActive == this.particles.length) this.firstActive = 0;
    }
  }

  private drawParticles() {
    let i;
    
    // Draw active particles
    if (this.firstActive < this.firstFree) {
      for (i = this.firstActive; i < this.firstFree; i++) {
        this.particles[i].draw(this.ctx, this.image);
      }
    }
    if (this.firstFree < this.firstActive) {
      for (i = this.firstActive; i < this.particles.length; i++) {
        this.particles[i].draw(this.ctx, this.image);
      }
      for (i = 0; i < this.firstFree; i++) {
        this.particles[i].draw(this.ctx, this.image);
      }
    }
  }

  private render = () => {
    // Next animation frame
    this.animationId = requestAnimationFrame(this.render);
    
    // Update time
    const newTime = new Date().getTime() / 1000;
    const deltaTime = newTime - (this.time || newTime);
    this.time = newTime;
    
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Create new particles
    const particleRate = this.settings.particles.length / this.settings.particles.duration;
    const amount = particleRate * deltaTime;
    for (let i = 0; i < amount; i++) {
      const pos = this.pointOnHeart(Math.PI - 2 * Math.PI * Math.random());
      const dir = pos.clone().length(this.settings.particles.velocity) as Point;
      this.addParticle(
        this.canvas.width / 2 + pos.x,
        this.canvas.height / 2 - pos.y,
        dir.x,
        -dir.y
      );
    }
    
    this.updateParticles(deltaTime);
    this.drawParticles();
  };

  private resize() {
    this.canvas.width = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
  }

  start() {
    this.resize();
    this.render();
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
}

class Point {
  x: number;
  y: number;
  
  constructor(x?: number, y?: number) {
    this.x = typeof x !== "undefined" ? x : 0;
    this.y = typeof y !== "undefined" ? y : 0;
  }
  
  clone(): Point {
    return new Point(this.x, this.y);
  }
  
  length(length?: number): Point | number {
    if (typeof length == "undefined") {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    this.normalize();
    this.x *= length;
    this.y *= length;
    return this;
  }
  
  normalize(): Point {
    const length = this.length() as number;
    this.x /= length;
    this.y /= length;
    return this;
  }
}

class Particle {
  position: Point;
  velocity: Point;
  acceleration: Point;
  age: number;
  
  constructor() {
    this.position = new Point();
    this.velocity = new Point();
    this.acceleration = new Point();
    this.age = 0;
  }
  
  initialize(x: number, y: number, dx: number, dy: number) {
    this.position.x = x;
    this.position.y = y;
    this.velocity.x = dx;
    this.velocity.y = dy;
    this.acceleration.x = dx * -0.75; // settings.particles.effect
    this.acceleration.y = dy * -0.75; // settings.particles.effect
    this.age = 0;
  }
  
  update(deltaTime: number) {
    this.position.x += this.velocity.x * deltaTime;
    this.position.y += this.velocity.y * deltaTime;
    this.velocity.x += this.acceleration.x * deltaTime;
    this.velocity.y += this.acceleration.y * deltaTime;
    this.age += deltaTime;
  }
  
  draw(context: CanvasRenderingContext2D, image: HTMLImageElement) {
    const ease = (t: number) => --t * t * t + 1;
    const size = image.width * ease(this.age / 2); // settings.particles.duration
    context.globalAlpha = 1 - this.age / 2; // settings.particles.duration
    context.drawImage(
      image,
      this.position.x - size / 2,
      this.position.y - size / 2,
      size,
      size
    );
  }
}

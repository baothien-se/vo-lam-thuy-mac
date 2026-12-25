interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
  isCalligraphy: boolean;
}

export class ParticlePool {
  private particles: Particle[] = [];
  private pCursor = 0;
  private texts: FloatingText[] = [];
  private tCursor = 0;

  constructor(maxParticles = 260, maxTexts = 48) {
    for (let i = 0; i < maxParticles; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        color: '#fff',
        life: 0,
        maxLife: 1,
      });
    }
    for (let i = 0; i < maxTexts; i++) {
      this.texts.push({
        active: false,
        x: 0,
        y: 0,
        vy: -36,
        text: '',
        color: '#fff',
        scale: 1,
        life: 0,
        maxLife: 1,
        isCalligraphy: false,
      });
    }
  }

  clear(): void {
    for (const p of this.particles) p.active = false;
    for (const t of this.texts) t.active = false;
  }

  burst(x: number, y: number, color: string, count = 10, speed = 150, size = 4.5, life = 0.45): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.pCursor];
      this.pCursor = (this.pCursor + 1) % this.particles.length;
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
      p.size = size * (0.6 + Math.random() * 0.7);
      p.color = i % 3 === 0 ? '#1b1917' : color;
      p.life = life * (0.65 + Math.random() * 0.5);
      p.maxLife = p.life;
    }
  }

  spawnText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1,
    isCalligraphy = false
  ): void {
    const t = this.texts[this.tCursor];
    this.tCursor = (this.tCursor + 1) % this.texts.length;
    t.active = true;
    t.x = x + (Math.random() - 0.5) * 20;
    t.y = y - 16;
    t.vy = isCalligraphy ? -28 : -44;
    t.text = text;
    t.color = color;
    t.scale = scale;
    t.life = isCalligraphy ? 1.25 : 0.78;
    t.maxLife = t.life;
    t.isCalligraphy = isCalligraphy;
  }

  update(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
    }
    for (const t of this.texts) {
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      t.y += t.vy * dt;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      const ratio = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, ratio);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + ratio * 0.7), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of this.texts) {
      if (!t.active) continue;
      const ratio = t.life / t.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.4);
      const px = Math.round((t.isCalligraphy ? 20 : 14) * t.scale);
      ctx.font = `bold ${px}px "Noto Serif", Georgia, serif`;
      ctx.lineWidth = t.isCalligraphy ? 4 : 3;
      ctx.strokeStyle = 'rgba(20, 16, 14, 0.88)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}

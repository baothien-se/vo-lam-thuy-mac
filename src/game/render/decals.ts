import type { BiomePalette } from './inkPalette';

interface InkDecal {
  active: boolean;
  kind: 'arc' | 'ring' | 'dash' | 'splatter';
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface AmbientFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
}

export class DecalAndAmbientPool {
  private decals: InkDecal[] = [];
  private cursor = 0;
  private flakes: AmbientFlake[] = [];

  constructor(maxDecals = 64, flakeCount = 34) {
    for (let i = 0; i < maxDecals; i++) {
      this.decals.push({
        active: false,
        kind: 'arc',
        x: 0,
        y: 0,
        angle: 0,
        radius: 40,
        color: '#1b1917',
        life: 0,
        maxLife: 1,
      });
    }
    for (let i = 0; i < flakeCount; i++) {
      this.flakes.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        vx: -18 - Math.random() * 24,
        vy: 14 + Math.random() * 22,
        size: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.5,
        alpha: 0.35 + Math.random() * 0.45,
      });
    }
  }

  clear(): void {
    for (const d of this.decals) d.active = false;
  }

  add(kind: InkDecal['kind'], x: number, y: number, angle: number, radius: number, color: string, life = 3.2): void {
    const slot = this.decals[this.cursor];
    this.cursor = (this.cursor + 1) % this.decals.length;
    slot.active = true;
    slot.kind = kind;
    slot.x = x;
    slot.y = y;
    slot.angle = angle;
    slot.radius = radius;
    slot.color = color;
    slot.life = life;
    slot.maxLife = life;
  }

  update(dt: number, viewW: number, viewH: number): void {
    for (const d of this.decals) {
      if (!d.active) continue;
      d.life -= dt;
      if (d.life <= 0) d.active = false;
    }

    const w = Math.max(400, viewW);
    const h = Math.max(300, viewH);
    for (const f of this.flakes) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.vrot * dt;
      if (f.x < -20) f.x = w + 15;
      if (f.y > h + 20) {
        f.y = -15;
        f.x = Math.random() * (w + 120);
      }
    }
  }

  renderDecals(ctx: CanvasRenderingContext2D): void {
    for (const d of this.decals) {
      if (!d.active) continue;
      const alpha = Math.max(0, Math.min(1, d.life / d.maxLife)) * 0.38;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.globalAlpha = alpha;

      if (d.kind === 'arc') {
        // Calligraphic brush slash left on ground
        ctx.strokeStyle = '#1b1917';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, d.radius * 0.78, -0.95, 0.95);
        ctx.stroke();

        ctx.strokeStyle = d.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, d.radius * 0.84, -0.8, 0.8);
        ctx.stroke();
      } else if (d.kind === 'ring') {
        ctx.strokeStyle = '#1b1917';
        ctx.lineWidth = 6;
        ctx.setLineDash([28, 10, 14, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, d.radius * 0.88, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(0, 0, d.radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      } else if (d.kind === 'dash') {
        const grad = ctx.createLinearGradient(0, 0, d.radius, 0);
        grad.addColorStop(0, 'rgba(27,25,23,0)');
        grad.addColorStop(0.5, '#1b1917');
        grad.addColorStop(1, d.color);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(d.radius, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#1b1917';
        ctx.beginPath();
        ctx.arc(0, 0, d.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.radius * 0.15, -d.radius * 0.1, d.radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  renderAmbientScreen(ctx: CanvasRenderingContext2D, palette: BiomePalette): void {
    ctx.save();
    for (const f of this.flakes) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = palette.ambientColor;
      if (palette.ambientKind === 'bamboo') {
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size * 1.9, f.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (palette.ambientKind === 'snow') {
        ctx.beginPath();
        ctx.arc(0, 0, f.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size, f.size * 0.58, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

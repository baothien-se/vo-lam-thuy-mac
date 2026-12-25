import { MAPS } from '../../data/maps';
import { t } from '../../i18n';
import type { GameEvent, Locale, MapDef, WorldState } from '../types';
import { REACTIONS } from '../sim/elements';
import { DecalAndAmbientPool } from './decals';
import { BIOME_PALETTES, ELEMENT_COLORS, RARITY_COLORS } from './inkPalette';
import { ParticlePool } from './particles';
import { drawEnemySprite, drawGroundLoot, drawNpcSprite, drawPlayerSprite, drawProjectile } from './sprites';

export class InkRenderer {
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private decals = new DecalAndAmbientPool(64, 34);
  private particles = new ParticlePool(260, 48);
  private lastMapId: string | null = null;

  resize(width: number, height: number, dpr: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    this.dpr = Math.min(2, Math.max(1, dpr));
  }

  ingestEvents(events: GameEvent[], locale: Locale): void {
    for (const ev of events) {
      switch (ev.type) {
        case 'skill_cast': {
          const color = ELEMENT_COLORS[ev.element].main;
          if (ev.slot === 'ult' || ev.slot === 's2') {
            this.decals.add('ring', ev.x, ev.y, ev.angle, ev.radius, color, 3.6);
            this.particles.burst(ev.x, ev.y, color, ev.slot === 'ult' ? 24 : 14, 210, 5.5, 0.55);
          } else {
            this.decals.add('arc', ev.x, ev.y, ev.angle, Math.max(60, ev.radius), color, 2.4);
            this.particles.burst(ev.x + Math.cos(ev.angle) * 32, ev.y + Math.sin(ev.angle) * 32, color, 7, 130, 4, 0.35);
          }
          break;
        }
        case 'dash': {
          const ang = Math.atan2(ev.dy, ev.dx);
          const color = ELEMENT_COLORS[ev.element].main;
          this.decals.add('dash', ev.x, ev.y, ang, 120, color, 2.2);
          this.particles.burst(ev.x, ev.y, '#1b1917', 10, 120, 4.5, 0.35);
          break;
        }
        case 'hit': {
          const color = ev.targetIsPlayer
            ? '#ef4444'
            : ev.crit
              ? '#fbbf24'
              : ELEMENT_COLORS[ev.element].main;
          this.particles.burst(ev.x, ev.y, color, ev.crit ? 10 : 5, 130, 3.5, 0.3);
          const prefix = ev.targetIsPlayer ? '-' : ev.crit ? '★' : '';
          this.particles.spawnText(ev.x, ev.y, `${prefix}${ev.amount}`, color, ev.crit ? 1.25 : 0.95);
          break;
        }
        case 'reaction': {
          const def = REACTIONS[ev.reactionId];
          this.decals.add('splatter', ev.x, ev.y, Math.random() * Math.PI * 2, 85, def.color, 4.0);
          this.particles.burst(ev.x, ev.y, def.color, 22, 230, 6, 0.6);
          this.particles.spawnText(ev.x, ev.y - 26, t(locale, def.nameKey), def.color, 1.15, true);
          break;
        }
        case 'break': {
          this.decals.add('ring', ev.x, ev.y, 0, 120, '#c83e2b', 3.5);
          this.particles.burst(ev.x, ev.y, '#facc15', 22, 240, 5.5, 0.55);
          this.particles.spawnText(ev.x, ev.y - 32, t(locale, 'canvas.break'), '#facc15', 1.4, true);
          break;
        }
        case 'perfect_dodge': {
          this.particles.burst(ev.x, ev.y, '#c83e2b', 18, 220, 5, 0.5);
          this.particles.spawnText(ev.x, ev.y - 28, t(locale, 'canvas.perfectDodge'), '#fde68a', 1.35, true);
          break;
        }
        case 'level_up': {
          this.decals.add('ring', ev.x, ev.y, 0, 110, '#f59e0b', 4.0);
          this.particles.burst(ev.x, ev.y, '#f59e0b', 28, 220, 6, 0.7);
          this.particles.spawnText(ev.x, ev.y - 36, t(locale, 'canvas.levelUp'), '#fde047', 1.4, true);
          break;
        }
        case 'loot_drop': {
          if (ev.isGold) {
            this.particles.burst(ev.x, ev.y, '#f59e0b', 20, 170, 5, 0.65);
            this.particles.spawnText(ev.x, ev.y - 24, t(locale, 'canvas.goldDrop'), '#fbbf24', 1.15, true);
          } else if (ev.rarity) {
            this.particles.burst(ev.x, ev.y, RARITY_COLORS[ev.rarity], 8, 110, 3.5, 0.35);
          }
          break;
        }
        default:
          break;
      }
    }
  }

  private drawMapGround(ctx: CanvasRenderingContext2D, map: MapDef, time: number): void {
    const pal = BIOME_PALETTES[map.biome];

    // Rice-paper base wash
    ctx.fillStyle = pal.bgBase;
    ctx.fillRect(0, 0, map.width, map.height);

    // Subtle ink-wash mountain hills & mist bands
    ctx.fillStyle = pal.bgWash;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 6; i++) {
      const cx = (i + 0.5) * (map.width / 6);
      const cy = i % 2 === 0 ? 110 : map.height - 110;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 260, 110, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Soft ink brushwork grid lines for spatial movement reference
    ctx.strokeStyle = pal.gridInk;
    ctx.lineWidth = 1.5;
    for (let x = 120; x < map.width; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, map.height);
      ctx.stroke();
    }
    for (let y = 120; y < map.height; y += 160) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(map.width, y);
      ctx.stroke();
    }

    // Special landmarks per mode
    if (map.id === 'ba_lang') {
      // Village stone plaza circle
      ctx.strokeStyle = 'rgba(42, 34, 24, 0.22)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(700, 520, 230, 0, Math.PI * 2);
      ctx.stroke();
    } else if (map.id === 'tong_kim') {
      // Song (blue) & Jin (crimson) camp banners + Center Flag Circle
      ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
      ctx.fillRect(40, 100, 260, map.height - 200);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
      ctx.fillRect(map.width - 300, 100, 260, map.height - 200);

      ctx.strokeStyle = 'rgba(202, 138, 4, 0.55)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(1000, 550, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (map.id === 'loi_dai') {
      // Tai Chi Arena Ring
      ctx.strokeStyle = 'rgba(27, 25, 23, 0.28)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(600, 450, 310, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Obstacles (ink rocks, bamboo groves, ponds, shrines)
    for (const ob of map.obstacles) {
      ctx.save();
      if (ob.kind === 'water') {
        ctx.fillStyle = pal.waterFill;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 36);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
          ob.x + ob.w * 0.5,
          ob.y + ob.h * 0.5,
          ob.w * 0.32 + Math.sin(time * 2) * 5,
          ob.h * 0.24,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      } else if (ob.kind === 'tree') {
        ctx.fillStyle = 'rgba(20, 18, 15, 0.2)';
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w * 0.5, ob.y + ob.h * 0.72, ob.w * 0.46, ob.h * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.treeFill;
        ctx.beginPath();
        ctx.arc(ob.x + ob.w * 0.35, ob.y + ob.h * 0.45, ob.w * 0.34, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.w * 0.66, ob.y + ob.h * 0.5, ob.w * 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = pal.rockFill;
        ctx.strokeStyle = '#1b1917';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 16);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Outer ink frame border
    ctx.strokeStyle = '#1b1917';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, map.width - 10, map.height - 10);
  }

  render(ctx: CanvasRenderingContext2D, state: WorldState, dt: number, locale: Locale): void {
    const map = MAPS[state.mapId];
    const pal = BIOME_PALETTES[map.biome];

    if (this.lastMapId !== state.mapId) {
      this.decals.clear();
      this.particles.clear();
      this.lastMapId = state.mapId;
    }

    this.decals.update(dt, this.width, this.height);
    this.particles.update(dt);

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Fill outer background
    ctx.fillStyle = '#161412';
    ctx.fillRect(0, 0, this.width, this.height);

    // Camera transform + Screen Shake
    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * 2 * state.shakeIntensity;
      shakeY = (Math.random() - 0.5) * 2 * state.shakeIntensity;
    }

    // Dynamic gentle zoom on compact mobile portrait screens so combat stays clear
    const zoom = this.width < 640 ? 0.82 : 1.0;
    ctx.save();
    ctx.translate(this.width * 0.5 + shakeX, this.height * 0.5 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-state.cameraX, -state.cameraY);

    // 1. Ink-wash ground & obstacles
    this.drawMapGround(ctx, map, state.time);

    // 2. Persistent fading brush decals (Thủy Mặc Lưu Ảnh)
    this.decals.renderDecals(ctx);

    // 3. Active Hazard Zones
    for (const hz of state.hazards) {
      const ec = ELEMENT_COLORS[hz.element];
      const ratio = Math.min(1, hz.remaining / hz.maxRemaining);
      ctx.save();
      ctx.globalAlpha = 0.28 + ratio * 0.22;
      ctx.fillStyle = ec.glow;
      ctx.strokeStyle = ec.main;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4. Red & Gold Boss Telegraphs
    for (const e of state.enemies) {
      if (!e.telegraph) continue;
      const tele = e.telegraph;
      const prog = Math.min(1, tele.elapsed / tele.duration);
      const isGold = tele.kind === 'gold';
      const stroke = isGold ? '#facc15' : '#ef4444';
      const fill = isGold ? 'rgba(250, 204, 21, 0.22)' : 'rgba(239, 68, 68, 0.22)';

      ctx.save();
      ctx.translate(tele.x, tele.y);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;

      if (tele.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, tele.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner expanding fill ring indicating impact moment
        ctx.fillStyle = isGold ? 'rgba(250, 204, 21, 0.38)' : 'rgba(239, 68, 68, 0.38)';
        ctx.beginPath();
        ctx.arc(0, 0, tele.radius * prog, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, tele.radius, tele.angle - tele.coneArc * 0.5, tele.angle + tele.coneArc * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(239, 68, 68, 0.36)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, tele.radius * prog, tele.angle - tele.coneArc * 0.5, tele.angle + tele.coneArc * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. Ground Loot & Encounter Scroll Node
    for (const lt of state.loot) {
      drawGroundLoot(ctx, lt, state.time);
    }

    if (state.encounterNode) {
      const en = state.encounterNode;
      ctx.save();
      ctx.translate(en.x, en.y + Math.sin(state.time * 4) * 5);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 28 + Math.sin(state.time * 5) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-13, -16, 26, 32, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c83e2b';
      ctx.font = 'bold 16px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('奇', 0, 1);
      ctx.restore();
    }

    // 6. Y-Sorted Entities (NPCs, Enemies, Player)
    type RenderItem = { y: number; draw: () => void };
    const queue: RenderItem[] = [];

    for (const npc of map.npcs) {
      const near = Math.hypot(state.player.x - npc.x, state.player.y - npc.y) < 92;
      queue.push({
        y: npc.y,
        draw: () => drawNpcSprite(ctx, npc, state.time, t(locale, npc.nameKey), near),
      });
    }

    for (const enemy of state.enemies) {
      queue.push({
        y: enemy.y,
        draw: () => drawEnemySprite(ctx, enemy, state.time, t(locale, enemy.nameKey)),
      });
    }

    queue.push({
      y: state.player.y,
      draw: () => drawPlayerSprite(ctx, state.player, state.time),
    });

    queue.sort((a, b) => a.y - b.y);
    for (const item of queue) item.draw();

    // 7. Projectiles & Combat Particles / Floating Damage
    for (const proj of state.projectiles) {
      drawProjectile(ctx, proj);
    }
    this.particles.render(ctx);

    ctx.restore(); // end world camera transform

    // 8. Ambient Biome Petals / Bamboo Leaves / Snowflakes in screen space
    this.decals.renderAmbientScreen(ctx, pal);

    // 9. Signature Thủy Mặc Lưu Ảnh Cinematic Ink-and-Crimson Flash (Perfect Dodge / Phá Chiêu / Ultimate)
    if (state.cinematicFlashTimer > 0) {
      const alpha = Math.min(1, state.cinematicFlashTimer * 3.5);
      ctx.save();
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.5,
        this.width * 0.16,
        this.width * 0.5,
        this.height * 0.5,
        this.width * 0.65
      );
      grad.addColorStop(0, 'rgba(20, 16, 14, 0)');
      grad.addColorStop(0.75, `rgba(20, 16, 14, ${0.38 * alpha})`);
      grad.addColorStop(1, `rgba(200, 62, 43, ${0.42 * alpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      if (state.cinematicCalloutKey) {
        ctx.globalAlpha = alpha * 0.92;
        ctx.font = `bold ${this.width < 640 ? 34 : 52}px "Noto Serif", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#161412';
        ctx.lineWidth = 8;
        const callout = t(locale, state.cinematicCalloutKey);
        ctx.strokeText(callout, this.width * 0.5, this.height * 0.28);
        ctx.fillStyle = '#f5eedc';
        ctx.fillText(callout, this.width * 0.5, this.height * 0.28);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

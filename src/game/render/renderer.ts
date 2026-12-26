import { MAPS } from '../../data/maps';
import { t } from '../../i18n';
import type { GameEvent, Locale, MapDef, WorldState } from '../types';
import { REACTIONS } from '../sim/elements';
import { assetCache } from './assetLoader';
import { DecalAndAmbientPool } from './decals';
import { BIOME_PALETTES, ELEMENT_COLORS, RARITY_COLORS } from './inkPalette';
import { ParticlePool } from './particles';
import {
  drawEnemySprite,
  drawGroundLoot,
  drawLandmark,
  drawNpcSprite,
  drawPlayerSprite,
  drawProjectile,
  drawWorldChest,
} from './sprites';

export class InkRenderer {
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private decals = new DecalAndAmbientPool(64, 38);
  private particles = new ParticlePool(260, 48);
  private lastMapId: string | null = null;

  constructor() {
    assetCache.preloadAll();
  }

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
            this.particles.burst(ev.x, ev.y, color, ev.slot === 'ult' ? 28 : 16, 220, 6, 0.55);
          } else {
            this.decals.add('arc', ev.x, ev.y, ev.angle, Math.max(65, ev.radius), color, 2.4);
            this.particles.burst(ev.x + Math.cos(ev.angle) * 36, ev.y + Math.sin(ev.angle) * 36, color, 8, 140, 4.2, 0.35);
          }
          break;
        }
        case 'dash': {
          const ang = Math.atan2(ev.dy, ev.dx);
          const color = ELEMENT_COLORS[ev.element].main;
          this.decals.add('dash', ev.x, ev.y, ang, 130, color, 2.2);
          this.particles.burst(ev.x, ev.y, color, 12, 130, 4.5, 0.35);
          break;
        }
        case 'hit': {
          const color = ev.targetIsPlayer
            ? '#ef4444'
            : ev.crit
              ? '#fbbf24'
              : ELEMENT_COLORS[ev.element].main;
          this.particles.burst(ev.x, ev.y, color, ev.crit ? 12 : 6, 140, 3.8, 0.32);
          const prefix = ev.targetIsPlayer ? '-' : ev.crit ? '★' : '';
          this.particles.spawnText(ev.x, ev.y - 24, `${prefix}${ev.amount}`, color, ev.crit ? 1.3 : 1.0);
          break;
        }
        case 'reaction': {
          const def = REACTIONS[ev.reactionId];
          this.decals.add('splatter', ev.x, ev.y, Math.random() * Math.PI * 2, 92, def.color, 4.0);
          this.particles.burst(ev.x, ev.y, def.color, 26, 240, 6.2, 0.6);
          this.particles.spawnText(ev.x, ev.y - 44, t(locale, def.nameKey), def.color, 1.2, true);
          break;
        }
        case 'break': {
          this.decals.add('ring', ev.x, ev.y, 0, 130, '#c83e2b', 3.5);
          this.particles.burst(ev.x, ev.y, '#facc15', 24, 250, 5.8, 0.55);
          this.particles.spawnText(ev.x, ev.y - 52, t(locale, 'canvas.break'), '#facc15', 1.45, true);
          break;
        }
        case 'perfect_dodge': {
          this.particles.burst(ev.x, ev.y, '#c83e2b', 20, 230, 5.2, 0.52);
          this.particles.spawnText(ev.x, ev.y - 46, t(locale, 'canvas.perfectDodge'), '#fde68a', 1.4, true);
          break;
        }
        case 'level_up': {
          this.decals.add('ring', ev.x, ev.y, 0, 150, '#f59e0b', 4.5);
          this.particles.burst(ev.x, ev.y, '#fde047', 42, 280, 6.8, 0.85);
          this.particles.spawnText(ev.x, ev.y - 62, t(locale, 'canvas.levelUp'), '#fde047', 1.55, true);
          break;
        }
        case 'rage_burst': {
          const color = ELEMENT_COLORS[ev.element].main;
          this.decals.add('ring', ev.x, ev.y, 0, 220, '#fbbf24', 4.0);
          this.particles.burst(ev.x, ev.y, color, 38, 320, 7, 0.72);
          this.particles.spawnText(ev.x, ev.y - 60, t(locale, 'canvas.rageBurst'), '#fde047', 1.5, true);
          break;
        }
        case 'chest_open': {
          this.particles.burst(ev.x, ev.y, ev.tier === 'gold' ? '#fbbf24' : '#38bdf8', 24, 190, 5.2, 0.6);
          this.particles.spawnText(ev.x, ev.y - 36, `+${ev.silver} 🪙`, '#fde047', 1.25, true);
          break;
        }
        case 'loot_drop': {
          if (ev.isGold) {
            this.particles.burst(ev.x, ev.y, '#f59e0b', 22, 180, 5.2, 0.65);
            this.particles.spawnText(ev.x, ev.y - 36, t(locale, 'canvas.goldDrop'), '#fbbf24', 1.2, true);
          } else if (ev.rarity) {
            this.particles.burst(ev.x, ev.y, RARITY_COLORS[ev.rarity], 9, 120, 3.8, 0.35);
          }
          break;
        }
        default:
          break;
      }
    }
  }

  private drawMapGround(ctx: CanvasRenderingContext2D, map: MapDef, time: number, locale: Locale): void {
    const pal = BIOME_PALETTES[map.biome] ?? BIOME_PALETTES.village;
    const bgImg = assetCache.get(map.bgImage);

    if (bgImg) {
      if (map.width >= 3000) {
        // Seamless 2x2 mirrored painted terrain tiles so huge 3600x2400 maps remain crisp!
        const hw = map.width * 0.5;
        const hh = map.height * 0.5;
        ctx.drawImage(bgImg, 0, 0, hw, hh);
        ctx.save();
        ctx.translate(map.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, hw, hh);
        ctx.restore();
        ctx.save();
        ctx.translate(0, map.height);
        ctx.scale(1, -1);
        ctx.drawImage(bgImg, 0, 0, hw, hh);
        ctx.restore();
        ctx.save();
        ctx.translate(map.width, map.height);
        ctx.scale(-1, -1);
        ctx.drawImage(bgImg, 0, 0, hw, hh);
        ctx.restore();
      } else {
        ctx.drawImage(bgImg, 0, 0, map.width, map.height);
      }
      // Subtle sunlit golden-jade atmospheric sheen (bright & vivid like VLCM, never muddy!)
      const sunGrad = ctx.createRadialGradient(map.width * 0.28, map.height * 0.2, 80, map.width * 0.5, map.height * 0.5, map.width * 0.85);
      sunGrad.addColorStop(0, 'rgba(255, 248, 214, 0.08)');
      sunGrad.addColorStop(1, 'rgba(10, 24, 22, 0.06)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, map.width, map.height);
    } else {
      ctx.fillStyle = pal.bgBase;
      ctx.fillRect(0, 0, map.width, map.height);
    }

    // Subtle Multi-Zone Territory Markings & Level Signposts across huge field maps!
    if (map.zones && map.zones.length > 0) {
      for (const z of map.zones) {
        ctx.save();
        ctx.fillStyle = z.tint;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = z.isBossZone ? 'rgba(239, 68, 68, 0.42)' : 'rgba(218, 178, 106, 0.25)';
        ctx.lineWidth = 3;
        ctx.setLineDash([18, 14]);
        ctx.strokeRect(z.x, z.y, z.w, z.h);
        ctx.setLineDash([]);

        // Engraved zone emblem near top-left of each territory
        ctx.font = 'bold 20px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(254, 243, 199, 0.52)';
        ctx.fillText(`${t(locale, z.nameKey)}  [Lv.${z.minLevel}–${z.maxLevel}]`, z.x + 28, z.y + 42);
        ctx.restore();
      }
    }

    if (map.id === 'tong_kim') {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 8]);
      ctx.beginPath();
      ctx.arc(1000, 550, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Subtle glowing boundary frame
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.45)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, map.width - 8, map.height - 8);
    void time;
  }

  render(ctx: CanvasRenderingContext2D, state: WorldState, dt: number, locale: Locale): void {
    const map = MAPS[state.mapId];
    const pal = BIOME_PALETTES[map.biome] ?? BIOME_PALETTES.village;

    if (this.lastMapId !== state.mapId) {
      this.decals.clear();
      this.particles.clear();
      this.lastMapId = state.mapId;
    }

    this.decals.update(dt, this.width, this.height);
    this.particles.update(dt);

    // Emit organic footstep / galloping hoof dust while player is moving!
    if (state.playerMotion.speedRatio > 0.12) {
      state.playerMotion.dustTimer -= dt;
      if (state.playerMotion.dustTimer <= 0) {
        state.playerMotion.dustTimer = state.player.mounted ? 0.12 : 0.22;
        this.particles.burst(
          state.player.x,
          state.player.y + 20,
          state.player.mounted ? '#e7d5b5' : '#a8a29e',
          state.player.mounted ? 4 : 2,
          55,
          state.player.mounted ? 3.8 : 2.6,
          0.34
        );
      }
    }

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#0e0c0a';
    ctx.fillRect(0, 0, this.width, this.height);

    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * 2 * state.shakeIntensity;
      shakeY = (Math.random() - 0.5) * 2 * state.shakeIntensity;
    }

    const zoom = this.width < 640 ? 0.76 : 0.96;
    const halfViewW = (this.width * 0.5) / zoom;
    const halfViewH = (this.height * 0.5) / zoom;
    const camX =
      map.width > halfViewW * 2
        ? Math.max(halfViewW, Math.min(map.width - halfViewW, state.cameraX))
        : map.width * 0.5;
    const camY =
      map.height > halfViewH * 2
        ? Math.max(halfViewH, Math.min(map.height - halfViewH, state.cameraY))
        : map.height * 0.5;

    ctx.save();
    ctx.translate(this.width * 0.5 + shakeX, this.height * 0.5 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    // 1. Real Painted Scenic Map + Multi-Zone Territories
    this.drawMapGround(ctx, map, state.time, locale);

    // 2. Glowing Auto-Path Trail (when riding/walking to Quest objective!)
    if (state.autoPath?.active) {
      const ap = state.autoPath;
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.setLineDash([14, 12]);
      ctx.lineDashOffset = -state.time * 48;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(state.player.x, state.player.y + 18);
      ctx.lineTo(ap.targetX, ap.targetY + 14);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pulsing golden destination beacon
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ap.targetX, ap.targetY + 14, 24 + Math.sin(state.time * 6) * 5, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Calligraphic Brush Decals
    this.decals.renderDecals(ctx);

    // 4. Hazard Zones
    for (const hz of state.hazards) {
      const ec = ELEMENT_COLORS[hz.element];
      const ratio = Math.min(1, hz.remaining / hz.maxRemaining);
      ctx.save();
      ctx.globalAlpha = 0.32 + ratio * 0.25;
      ctx.fillStyle = ec.glow;
      ctx.strokeStyle = ec.main;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. Red & Gold Boss Telegraphs
    for (const e of state.enemies) {
      if (!e.telegraph) continue;
      const tele = e.telegraph;
      const prog = Math.min(1, tele.elapsed / tele.duration);
      const isGold = tele.kind === 'gold';
      const stroke = isGold ? '#facc15' : '#ef4444';
      const fill = isGold ? 'rgba(250, 204, 21, 0.24)' : 'rgba(239, 68, 68, 0.24)';

      ctx.save();
      ctx.translate(tele.x, tele.y);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.2;

      if (tele.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, tele.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isGold ? 'rgba(250, 204, 21, 0.44)' : 'rgba(239, 68, 68, 0.44)';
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

        ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, tele.radius * prog, tele.angle - tele.coneArc * 0.5, tele.angle + tele.coneArc * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Ground Loot, World Treasure Chests & Encounter Scroll
    for (const ch of state.chests) drawWorldChest(ctx, ch, state.time);
    for (const lt of state.loot) drawGroundLoot(ctx, lt, state.time);

    if (state.encounterNode) {
      const en = state.encounterNode;
      ctx.save();
      ctx.translate(en.x, en.y + Math.sin(state.time * 4) * 6);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.36)';
      ctx.beginPath();
      ctx.arc(0, 0, 32 + Math.sin(state.time * 5) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-14, -18, 28, 36, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c83e2b';
      ctx.font = 'bold 18px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('奇', 0, 1);
      ctx.restore();
    }

    // 7. Y-Sorted Living Landmarks & Illustrated 3D-Shaded Entities
    type RenderItem = { y: number; draw: () => void };
    const queue: RenderItem[] = [];

    if (map.landmarks) {
      for (const lm of map.landmarks) {
        queue.push({
          y: lm.y,
          draw: () => drawLandmark(ctx, lm, state.time),
        });
      }
    }

    for (const npc of map.npcs) {
      const near = Math.hypot(state.player.x - npc.x, state.player.y - npc.y) < 92;
      queue.push({
        y: npc.y,
        draw: () => drawNpcSprite(ctx, npc, state.time, t(locale, npc.nameKey), near, state.player.x),
      });
    }

    for (const enemy of state.enemies) {
      const isTargeted = enemy.uid === state.targetEnemyUid;
      queue.push({
        y: enemy.y,
        draw: () => drawEnemySprite(ctx, enemy, state.time, t(locale, enemy.nameKey), isTargeted),
      });
    }

    queue.push({
      y: state.player.y,
      draw: () => drawPlayerSprite(ctx, state.player, state.playerMotion, state.rageActiveTimer > 0, state.time),
    });

    queue.sort((a, b) => a.y - b.y);
    for (const item of queue) item.draw();

    // 8. Projectiles & Particles
    for (const proj of state.projectiles) drawProjectile(ctx, proj);
    this.particles.render(ctx);

    ctx.restore();

    // 9. Drifting Volumetric Mountain Mist Clouds + Ambient Petals / Leaves / Snow
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const mx = ((state.time * (14 + i * 4) + i * 420) % (this.width + 520)) - 260;
      const my = (i % 2 === 0 ? 0.18 : 0.72) * this.height + Math.sin(state.time * 0.35 + i) * 32;
      const mist = ctx.createRadialGradient(mx, my, 20, mx, my, 240);
      mist.addColorStop(0, 'rgba(235, 248, 245, 0.12)');
      mist.addColorStop(0.55, 'rgba(220, 240, 236, 0.05)');
      mist.addColorStop(1, 'rgba(220, 240, 236, 0)');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.ellipse(mx, my, 260, 120, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    this.decals.renderAmbientScreen(ctx, pal);

    // 10. Cinematic Crimson-Gold Flash on Perfect Dodge / Phá Chiêu / Ultimate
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
      grad.addColorStop(1, `rgba(200, 62, 43, ${0.44 * alpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      if (state.cinematicCalloutKey) {
        ctx.globalAlpha = alpha * 0.94;
        ctx.font = `bold ${this.width < 640 ? 34 : 54}px "Noto Serif", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#161412';
        ctx.lineWidth = 8;
        const callout = t(locale, state.cinematicCalloutKey);
        ctx.strokeText(callout, this.width * 0.5, this.height * 0.28);
        ctx.fillStyle = '#fde047';
        ctx.fillText(callout, this.width * 0.5, this.height * 0.28);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

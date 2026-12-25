import { SECTS } from '../../data/sects';
import type { EnemyEntity, GroundLoot, NpcEntity, PlayerState, Projectile } from '../types';
import { ELEMENT_COLORS, RARITY_COLORS } from './inkPalette';

export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  time: number
): void {
  const sect = SECTS[player.sect];
  const elem = ELEMENT_COLORS[sect.element];
  const bob = Math.sin(time * 7) * 1.6;
  const weaponEnhance = player.equipment.vu_khi?.enhanceLevel ?? 0;

  ctx.save();
  ctx.translate(player.x, player.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(20, 17, 14, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Enhanced weapon aura (+7, +10, +12)
  if (weaponEnhance >= 7) {
    const auraR = weaponEnhance >= 12 ? 32 : weaponEnhance >= 10 ? 28 : 24;
    ctx.strokeStyle = weaponEnhance >= 12 ? '#f59e0b' : elem.main;
    ctx.lineWidth = weaponEnhance >= 10 ? 2.6 : 1.8;
    ctx.globalAlpha = 0.55 + Math.sin(time * 6) * 0.2;
    ctx.beginPath();
    ctx.arc(0, 4, auraR, time * 2.4, time * 2.4 + Math.PI * 1.4);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Golden Bell shield bubble
  if (player.shield > 0) {
    ctx.strokeStyle = '#f4c542';
    ctx.fillStyle = 'rgba(244, 197, 66, 0.14)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Counter-buff crimson ring
  if (player.counterBuffTimer > 0) {
    ctx.strokeStyle = '#c83e2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 24 + Math.sin(time * 14) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Flowing Wuxia ink-wash robe
  ctx.fillStyle = '#1f1d1a';
  ctx.beginPath();
  ctx.moveTo(-14, 15);
  ctx.quadraticCurveTo(-16, -2 + bob, -8, -10 + bob);
  ctx.lineTo(8, -10 + bob);
  ctx.quadraticCurveTo(16, -2 + bob, 14, 15);
  ctx.closePath();
  ctx.fill();

  // Sect colored inner sash & trim
  ctx.fillStyle = elem.main;
  ctx.beginPath();
  ctx.moveTo(-6, -8 + bob);
  ctx.lineTo(6, -8 + bob);
  ctx.lineTo(4, 12);
  ctx.lineTo(-4, 12);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = '#f3dcc0';
  ctx.beginPath();
  ctx.arc(0, -14 + bob, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Bamboo conical hat (Đấu Lạp) or Sect headwear
  ctx.fillStyle = player.sect === 'thieu_lam' ? '#c88b26' : '#262320';
  ctx.strokeStyle = elem.main;
  ctx.lineWidth = 1.5;
  if (player.sect === 'thieu_lam') {
    ctx.beginPath();
    ctx.arc(0, -17 + bob, 8.5, Math.PI, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-17, -16 + bob);
    ctx.lineTo(0, -27 + bob);
    ctx.lineTo(17, -16 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Weapon oriented along facing angle
  ctx.save();
  ctx.rotate(player.facing);
  ctx.strokeStyle = weaponEnhance >= 7 ? elem.main : '#e5e7eb';
  ctx.lineWidth = sect.weaponStyle === 'staff' ? 4 : 3;
  ctx.lineCap = 'round';
  if (sect.weaponStyle === 'staff') {
    ctx.beginPath();
    ctx.moveTo(-10, 12);
    ctx.lineTo(30, 12);
    ctx.stroke();
  } else if (sect.weaponStyle === 'palm_fire') {
    ctx.fillStyle = elem.glow;
    ctx.beginPath();
    ctx.arc(18, 6, 7 + Math.sin(time * 12) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(32, 4);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  enemy: EnemyEntity,
  time: number,
  label: string
): void {
  const elem = ELEMENT_COLORS[enemy.element];
  const r = enemy.radius;
  const bob = Math.sin(time * 6 + enemy.x * 0.05) * 1.5;

  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  // Shadow
  ctx.fillStyle = 'rgba(20, 16, 12, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.72, r * 0.9, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boss / Elite halo
  if (enemy.tier === 'boss' || enemy.tier === 'tong_kim_general' || enemy.tier === 'loi_dai_master') {
    ctx.strokeStyle = enemy.phase === 2 ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 7 + Math.sin(time * 7) * 2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (enemy.tier === 'elite' || enemy.tier === 'bounty') {
    ctx.strokeStyle = enemy.tier === 'bounty' ? '#dc2626' : '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Body
  const bodyColor =
    enemy.hitFlash > 0
      ? '#fff7ed'
      : enemy.faction === 'ally'
        ? '#1d4ed8'
        : enemy.tier === 'boss'
          ? '#2a1210'
          : '#2b2623';

  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = elem.main;
  ctx.lineWidth = enemy.tier === 'boss' ? 3 : 2;
  ctx.beginPath();
  ctx.arc(0, bob, r * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head / Crown
  ctx.fillStyle = enemy.hitFlash > 0 ? '#ffffff' : enemy.faction === 'ally' ? '#dbeafe' : '#e6ccb2';
  ctx.beginPath();
  ctx.arc(0, -r * 0.55 + bob, r * 0.4, 0, Math.PI * 2);
  ctx.fill();

  if (enemy.tier === 'boss' || enemy.tier === 'tong_kim_general') {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-12, -r * 0.85 + bob);
    ctx.lineTo(-6, -r * 1.25 + bob);
    ctx.lineTo(0, -r * 0.95 + bob);
    ctx.lineTo(6, -r * 1.25 + bob);
    ctx.lineTo(12, -r * 0.85 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Petrify / Stun / Stagger visual ring
  if (enemy.staggerTimer > 0) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 10, time * 5, time * 5 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Elemental Mark badge floating above enemy (so player sees Ngũ Hành Hóa Kình setup!)
  if (enemy.mark) {
    const mc = ELEMENT_COLORS[enemy.mark.element];
    ctx.fillStyle = mc.dark;
    ctx.strokeStyle = mc.main;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -r - 24, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = mc.badge;
    ctx.font = 'bold 10px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sym: Record<typeof enemy.mark.element, string> = { kim: '金', moc: '木', thuy: '水', hoa: '火', tho: '土' };
    ctx.fillText(sym[enemy.mark.element], 0, -r - 23.5);
  }

  // Compact HP bar above non-boss units
  if (enemy.tier !== 'boss' && enemy.tier !== 'loi_dai_master') {
    const bw = Math.max(36, r * 1.9);
    const by = -r - 12;
    ctx.fillStyle = 'rgba(15, 12, 10, 0.72)';
    ctx.fillRect(-bw / 2, by, bw, 5);
    ctx.fillStyle = enemy.faction === 'ally' ? '#38bdf8' : '#dc2626';
    ctx.fillRect(-bw / 2, by, bw * Math.max(0, enemy.hp / enemy.maxHp), 5);

    if (enemy.tier === 'elite' || enemy.tier === 'bounty' || enemy.tier === 'tong_kim_captain') {
      ctx.font = 'bold 11px serif';
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, by - 8);
    }
  }

  ctx.restore();
}

export function drawNpcSprite(
  ctx: CanvasRenderingContext2D,
  npc: NpcEntity,
  time: number,
  label: string,
  highlighted: boolean
): void {
  const bob = Math.sin(time * 3 + npc.x) * 1.2;
  ctx.save();
  ctx.translate(npc.x, npc.y);

  // Highlight ring when player is near
  if (highlighted) {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 4, 28 + Math.sin(time * 8) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(20, 16, 12, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3c3127';
  ctx.strokeStyle = '#d4af6a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-12, -10 + bob, 24, 24, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5dec2';
  ctx.beginPath();
  ctx.arc(0, -15 + bob, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Nameplate
  ctx.font = 'bold 12px "Noto Serif", serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(18, 15, 12, 0.9)';
  ctx.lineWidth = 3;
  ctx.strokeText(label, 0, -32);
  ctx.fillStyle = highlighted ? '#fde68a' : '#f5eedc';
  ctx.fillText(label, 0, -32);

  ctx.restore();
}

export function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile): void {
  const elem = ELEMENT_COLORS[proj.element];
  const ang = Math.atan2(proj.vy, proj.vx);
  ctx.save();
  ctx.translate(proj.x, proj.y);
  ctx.rotate(ang);

  if (proj.style === 'dragon') {
    // Fiery dragon wave
    ctx.fillStyle = elem.glow;
    ctx.beginPath();
    ctx.ellipse(-6, 0, proj.radius * 1.35, proj.radius * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(proj.radius * 0.35, 0, proj.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.style === 'sword' || proj.style === 'frost') {
    ctx.strokeStyle = '#1b1917';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, proj.radius, -0.95, 0.95);
    ctx.stroke();
    ctx.strokeStyle = elem.main;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, 0, proj.radius, -0.9, 0.9);
    ctx.stroke();
  } else if (proj.style === 'dart') {
    ctx.fillStyle = elem.main;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -4.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 4.5);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = elem.main;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b1917';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGroundLoot(ctx: CanvasRenderingContext2D, lt: GroundLoot, time: number): void {
  const pulse = 1 + Math.sin(time * 6 + lt.x) * 0.14;
  ctx.save();
  ctx.translate(lt.x, lt.y);

  const color =
    lt.kind === 'manual'
      ? '#f59e0b'
      : lt.kind === 'item' && lt.item
        ? RARITY_COLORS[lt.item.rarity]
        : lt.kind === 'tinh'
          ? '#a855f7'
          : '#eab308';

  // Vertical light beam for epic / legendary / manual
  if (lt.kind === 'manual' || (lt.item && (lt.item.rarity === 'legendary' || lt.item.rarity === 'epic'))) {
    const grad = ctx.createLinearGradient(0, 0, 0, -56);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(-5, -56, 10, 56);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = color;
  ctx.strokeStyle = '#1b1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, (lt.kind === 'silver' ? 5.5 : 8) * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

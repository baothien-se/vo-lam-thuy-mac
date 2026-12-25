import { MOUNTS } from '../../data/mounts';
import { SECTS } from '../../data/sects';
import type { EnemyEntity, GroundLoot, NpcEntity, PlayerState, Projectile } from '../types';
import { assetCache } from './assetLoader';
import { ELEMENT_COLORS, RARITY_COLORS } from './inkPalette';

function resolveEnemyImagePath(spriteKey: string): string {
  if (spriteKey.startsWith('hero_')) {
    return `assets/heroes/${spriteKey.slice(5)}.webp`;
  }
  return `assets/enemies/${spriteKey}.webp`;
}

export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  time: number
): void {
  const sect = SECTS[player.sect];
  const elem = ELEMENT_COLORS[sect.element];
  const bob = Math.sin(time * (player.mounted ? 11 : 6.5)) * (player.mounted ? 3.2 : 2.0);
  const weaponEnhance = player.equipment.vu_khi?.enhanceLevel ?? 0;
  const facingLeft = Math.cos(player.facing) < -0.15;

  ctx.save();
  ctx.translate(player.x, player.y);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(10, 8, 6, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 22, player.mounted ? 34 : 24, player.mounted ? 12 : 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle Heroic Underfoot Crest (VLTK style golden/elemental ring)
  ctx.strokeStyle = elem.main;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(0, 22, player.mounted ? 38 : 28, player.mounted ? 14 : 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Enhanced weapon radiant aura (+7 / +10 / +13 / +15)
  if (weaponEnhance >= 7) {
    const auraR = weaponEnhance >= 13 ? 44 : weaponEnhance >= 10 ? 38 : 32;
    const grad = ctx.createRadialGradient(0, -10, 6, 0, -10, auraR);
    grad.addColorStop(0, weaponEnhance >= 13 ? 'rgba(251, 191, 36, 0.35)' : elem.glow);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -10, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = weaponEnhance >= 13 ? '#fde047' : elem.main;
    ctx.lineWidth = weaponEnhance >= 10 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 20, auraR * 0.9, auraR * 0.32, 0, time * 2.5, time * 2.5 + Math.PI * 1.4);
    ctx.stroke();
  }

  // Golden Bell shield bubble
  if (player.shield > 0) {
    ctx.strokeStyle = '#f4c542';
    ctx.fillStyle = 'rgba(244, 197, 66, 0.14)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -10, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Counter-buff crimson ring
  if (player.counterBuffTimer > 0) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 20, 36 + Math.sin(time * 14) * 3, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw Mount underneath hero if mounted!
  let heroYOffset = 0;
  if (player.mounted && player.activeMount && MOUNTS[player.activeMount]) {
    const mountImg = assetCache.get(MOUNTS[player.activeMount].image);
    heroYOffset = -20;
    if (mountImg) {
      ctx.save();
      if (facingLeft) ctx.scale(-1, 1);
      const mw = 96;
      const mh = (mountImg.naturalHeight / mountImg.naturalWidth) * mw;
      ctx.drawImage(mountImg, -mw * 0.5, 24 - mh + bob, mw, mh);
      ctx.restore();
    }
  }

  // Draw REAL illustrated full-body Hero Sprite!
  const heroImg = assetCache.get(sect.heroSprite);
  if (heroImg) {
    ctx.save();
    if (facingLeft) ctx.scale(-1, 1);
    const targetH = player.mounted ? 76 : 86;
    const targetW = (heroImg.naturalWidth / heroImg.naturalHeight) * targetH;
    ctx.drawImage(heroImg, -targetW * 0.5, 24 - targetH + bob + heroYOffset, targetW, targetH);
    ctx.restore();
  }

  // Crisp Nameplate above Hero
  ctx.font = 'bold 12px "Noto Serif", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.92)';
  const nameY = (player.mounted ? -78 : -68) + bob;
  ctx.strokeText(player.name, 0, nameY);
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(player.name, 0, nameY);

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
  const bob = Math.sin(time * 5.5 + enemy.x * 0.04) * 2.0;
  const isBoss = enemy.tier === 'boss' || enemy.tier === 'tong_kim_general' || enemy.tier === 'loi_dai_master';
  const isElite = enemy.tier === 'elite' || enemy.tier === 'bounty' || enemy.tier === 'tong_kim_captain';
  const facingRight = Math.cos(enemy.facing) > 0.15;

  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 8, 6, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.75, r * 1.15, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boss / Elite glowing ground sigil
  if (isBoss) {
    const grad = ctx.createRadialGradient(0, 12, 8, 0, 12, r * 1.75);
    grad.addColorStop(0, enemy.phase === 2 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(245, 158, 11, 0.32)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 12, r * 1.75, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = enemy.phase === 2 ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.35, r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (isElite) {
    ctx.strokeStyle = enemy.tier === 'bounty' ? '#dc2626' : '#c084fc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.2, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (enemy.faction === 'ally') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.15, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw REAL illustrated Enemy / Boss Sprite!
  const img = assetCache.get(resolveEnemyImagePath(enemy.spriteKey));
  const targetH = isBoss ? 128 : isElite ? 94 : 72;
  if (img) {
    ctx.save();
    if (facingRight) ctx.scale(-1, 1);
    const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
    if (enemy.hitFlash > 0) {
      ctx.filter = 'brightness(2.1)';
    }
    ctx.drawImage(img, -targetW * 0.5, r * 0.75 - targetH + bob, targetW, targetH);
    ctx.restore();
  } else {
    ctx.fillStyle = elem.dark;
    ctx.beginPath();
    ctx.arc(0, -14 + bob, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Staggered swirling ring
  if (enemy.staggerTimer > 0) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.45, r * 0.55, 0, time * 5, time * 5 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const topY = r * 0.75 - targetH - 8;

  // Floating Elemental Mark Crest (for Ngũ Hành Hóa Kình!)
  if (enemy.mark) {
    const mc = ELEMENT_COLORS[enemy.mark.element];
    ctx.fillStyle = mc.dark;
    ctx.strokeStyle = mc.main;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, topY - 18, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = mc.badge;
    ctx.font = 'bold 11px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sym: Record<typeof enemy.mark.element, string> = { kim: '金', moc: '木', thuy: '水', hoa: '火', tho: '土' };
    ctx.fillText(sym[enemy.mark.element], 0, topY - 17.5);
  }

  // HP bar & nameplate
  if (!isBoss) {
    const bw = Math.max(44, r * 2.1);
    ctx.fillStyle = 'rgba(12, 10, 8, 0.82)';
    ctx.fillRect(-bw / 2, topY, bw, 6);
    ctx.fillStyle = enemy.faction === 'ally' ? '#38bdf8' : '#dc2626';
    ctx.fillRect(-bw / 2 + 1, topY + 1, (bw - 2) * Math.max(0, enemy.hp / enemy.maxHp), 4);

    if (isElite) {
      ctx.font = 'bold 11px "Noto Serif", serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10, 8, 6, 0.9)';
      ctx.strokeText(label, 0, topY - 8);
      ctx.fillStyle = '#fde68a';
      ctx.fillText(label, 0, topY - 8);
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
  const bob = Math.sin(time * 3 + npc.x) * 1.4;
  ctx.save();
  ctx.translate(npc.x, npc.y);

  // Golden Aura Pedestal
  ctx.fillStyle = 'rgba(12, 10, 8, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = highlighted ? '#fbbf24' : 'rgba(212, 175, 106, 0.55)';
  ctx.lineWidth = highlighted ? 2.8 : 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 20, 30 + (highlighted ? Math.sin(time * 7) * 3 : 0), 11, 0, 0, Math.PI * 2);
  ctx.stroke();

  const img = assetCache.get(resolveEnemyImagePath(npc.sprite));
  const targetH = 84;
  if (img) {
    const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
    ctx.drawImage(img, -targetW * 0.5, 22 - targetH + bob, targetW, targetH);
  }

  // Ornate NPC Nameplate Banner
  ctx.font = 'bold 12px "Noto Serif", serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(12, 10, 8, 0.92)';
  ctx.strokeText(label, 0, -68);
  ctx.fillStyle = highlighted ? '#fde047' : '#fef3c7';
  ctx.fillText(label, 0, -68);

  ctx.restore();
}

export function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile): void {
  const elem = ELEMENT_COLORS[proj.element];
  const ang = Math.atan2(proj.vy, proj.vx);
  ctx.save();
  ctx.translate(proj.x, proj.y);
  ctx.rotate(ang);

  if (proj.style === 'dragon') {
    const grad = ctx.createLinearGradient(-proj.radius * 1.6, 0, proj.radius, 0);
    grad.addColorStop(0, 'rgba(249, 115, 22, 0)');
    grad.addColorStop(0.55, '#f97316');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(-6, 0, proj.radius * 1.55, proj.radius * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(proj.radius * 0.45, 0, proj.radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else if (proj.style === 'sword' || proj.style === 'frost') {
    ctx.strokeStyle = elem.glow;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(-8, 0, proj.radius, -1.0, 1.0);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-8, 0, proj.radius, -0.9, 0.9);
    ctx.stroke();
  } else if (proj.style === 'dart') {
    ctx.fillStyle = elem.main;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-9, -5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-9, 5);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = elem.glow;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGroundLoot(ctx: CanvasRenderingContext2D, lt: GroundLoot, time: number): void {
  const pulse = 1 + Math.sin(time * 6 + lt.x) * 0.16;
  ctx.save();
  ctx.translate(lt.x, lt.y);

  const color =
    lt.kind === 'manual'
      ? '#f59e0b'
      : lt.kind === 'gem'
        ? '#38bdf8'
        : lt.kind === 'ma_thao'
          ? '#34d399'
          : lt.kind === 'item' && lt.item
            ? RARITY_COLORS[lt.item.rarity]
            : lt.kind === 'tinh'
              ? '#c084fc'
              : '#eab308';

  if (
    lt.kind === 'manual' ||
    lt.kind === 'gem' ||
    (lt.item && (lt.item.rarity === 'legendary' || lt.item.rarity === 'epic'))
  ) {
    const grad = ctx.createLinearGradient(0, 0, 0, -68);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(-6, -68, 12, 68);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = color;
  ctx.strokeStyle = '#1b1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, (lt.kind === 'silver' ? 6 : 9) * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

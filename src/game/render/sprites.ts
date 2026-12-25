import { MOUNTS } from '../../data/mounts';
import { SECTS } from '../../data/sects';
import type {
  EnemyEntity,
  GroundLoot,
  NpcEntity,
  PlayerMotionState,
  PlayerState,
  Projectile,
} from '../types';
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
  motion: PlayerMotionState,
  time: number
): void {
  const sect = SECTS[player.sect];
  const elem = ELEMENT_COLORS[sect.element];
  const weaponEnhance = player.equipment.vu_khi?.enhanceLevel ?? 0;
  const weaponArt = player.equipment.vu_khi?.weaponArt ?? sect.defaultWeaponArt;
  const facingLeft = Math.cos(player.facing) < -0.15;
  const moving = motion.speedRatio > 0.08;

  // Organic breathing & stride physics
  const breath = Math.sin(time * 3.4);
  const strideHop = moving ? Math.abs(Math.sin(motion.walkCycle)) * (player.mounted ? 7.5 : 5.8) : 0;
  const strideTilt = moving ? Math.sin(motion.walkCycle) * (player.mounted ? 0.095 : 0.075) : breath * 0.02;
  const leanX = Math.max(-0.14, Math.min(0.14, (motion.vx / 280) * 0.12));

  // Attack lunge & squash/stretch
  const isAttacking = motion.attackAnimTimer > 0;
  const atkProg = isAttacking ? 1 - motion.attackAnimTimer / Math.max(0.05, motion.attackAnimDuration) : 0;
  const atkSine = isAttacking ? Math.sin(atkProg * Math.PI) : 0;
  const lungeX = isAttacking ? Math.cos(motion.attackAnimAngle) * atkSine * 12 : 0;
  const lungeY = isAttacking ? Math.sin(motion.attackAnimAngle) * atkSine * 9 : 0;

  const scaleX = moving
    ? 1 + Math.cos(motion.walkCycle * 2) * 0.045
    : 1 - breath * 0.018 + atkSine * 0.06;
  const scaleY = moving
    ? 1 - Math.cos(motion.walkCycle * 2) * 0.045
    : 1 + breath * 0.024 - atkSine * 0.04;

  ctx.save();
  ctx.translate(player.x + lungeX, player.y + lungeY);

  // Dynamic ground shadow shrinking slightly on jump/stride apex
  const shadowScale = Math.max(0.75, 1 - strideHop * 0.022);
  ctx.fillStyle = 'rgba(10, 8, 6, 0.44)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    22,
    (player.mounted ? 35 : 24) * shadowScale,
    (player.mounted ? 12 : 9) * shadowScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Rotating Heroic Underfoot Crest
  ctx.strokeStyle = elem.main;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  ctx.ellipse(0, 22, player.mounted ? 38 : 28, player.mounted ? 14 : 10, 0, time * 1.1, time * 1.1 + Math.PI * 1.75);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Enhanced weapon radiant aura (+7 / +10 / +13 / +15)
  if (weaponEnhance >= 7) {
    const auraR = weaponEnhance >= 13 ? 46 : weaponEnhance >= 10 ? 39 : 33;
    const grad = ctx.createRadialGradient(0, -10, 6, 0, -10, auraR);
    grad.addColorStop(0, weaponEnhance >= 13 ? 'rgba(251, 191, 36, 0.36)' : elem.glow);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -10, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = weaponEnhance >= 13 ? '#fde047' : elem.main;
    ctx.lineWidth = weaponEnhance >= 10 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 20, auraR * 0.9, auraR * 0.32, 0, time * 2.8, time * 2.8 + Math.PI * 1.45);
    ctx.stroke();
  }

  // Golden Bell shield bubble
  if (player.shield > 0) {
    ctx.strokeStyle = '#f4c542';
    ctx.fillStyle = 'rgba(244, 197, 66, 0.14)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -10, 44 + Math.sin(time * 8) * 1.5, 0, Math.PI * 2);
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

  // Draw Animated Mount underneath hero (independent galloping pitch & hop!)
  let heroYOffset = 0;
  if (player.mounted && player.activeMount && MOUNTS[player.activeMount]) {
    const mountImg = assetCache.get(MOUNTS[player.activeMount].image);
    heroYOffset = -20;
    if (mountImg) {
      ctx.save();
      ctx.translate(0, 22 - strideHop);
      ctx.rotate(moving ? Math.sin(motion.walkCycle) * 0.12 + leanX : breath * 0.025);
      ctx.scale(facingLeft ? -scaleX : scaleX, scaleY);
      const mw = 98;
      const mh = (mountImg.naturalHeight / mountImg.naturalWidth) * mw;
      ctx.drawImage(mountImg, -mw * 0.5, -mh + 4, mw, mh);
      ctx.restore();
    }
  }

  // Draw REAL illustrated Hero Sprite with fluid breathing, stride tilt, & attack squash-stretch!
  const heroImg = assetCache.get(sect.heroSprite);
  const riderLagHop = player.mounted && moving ? Math.abs(Math.sin(motion.walkCycle - 0.45)) * 6.5 : strideHop;
  if (heroImg) {
    ctx.save();
    ctx.translate(0, 22 + heroYOffset - riderLagHop);
    ctx.rotate(strideTilt * 0.75 + leanX + (isAttacking ? (facingLeft ? -0.14 : 0.14) * atkSine : 0));
    ctx.scale(facingLeft ? -scaleX : scaleX, scaleY);
    const targetH = player.mounted ? 76 : 86;
    const targetW = (heroImg.naturalWidth / heroImg.naturalHeight) * targetH;
    ctx.drawImage(heroImg, -targetW * 0.5, -targetH + 2, targetW, targetH);
    ctx.restore();
  }

  // Draw ANIMATED EQUIPPED WEAPON floating/swinging dynamically alongside Hero!
  const weaponImg = assetCache.get(`assets/weapons/${weaponArt}.webp`);
  if (weaponImg) {
    ctx.save();
    const idleHoverY = -28 + heroYOffset - riderLagHop * 0.7 + Math.sin(time * 4.5) * 4.2;
    const sideSign = facingLeft ? -1 : 1;

    if (isAttacking) {
      // Sweeping arc slash / thrust animation with glowing elemental crescent smear!
      const isSpin = motion.attackAnimSlot === 'ult' || motion.attackAnimSlot === 's2';
      const swingAngle = isSpin
        ? motion.attackAnimAngle + atkProg * Math.PI * 2.2
        : motion.attackAnimAngle - 1.25 + atkProg * 2.55;
      const reach = isSpin ? 46 : 42 + atkSine * 14;
      const wx = Math.cos(swingAngle) * reach;
      const wy = -16 + Math.sin(swingAngle) * reach * 0.78;

      // Elemental crescent weapon smear trail
      ctx.strokeStyle = weaponEnhance >= 10 ? '#fde047' : elem.main;
      ctx.lineWidth = motion.attackAnimSlot === 'ult' ? 9 : 5.5;
      ctx.globalAlpha = Math.max(0, (1 - atkProg) * 0.85);
      ctx.beginPath();
      ctx.arc(0, -16, reach * 0.92, swingAngle - 0.95, swingAngle);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.translate(wx, wy);
      ctx.rotate(swingAngle + Math.PI * 0.25);
      const ws = motion.attackAnimSlot === 'ult' ? 48 : 40;
      ctx.beginPath();
      ctx.arc(0, 0, ws * 0.46, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.shadowColor = weaponEnhance >= 10 ? '#fde047' : elem.main;
      ctx.shadowBlur = weaponEnhance >= 7 ? 14 : 8;
      ctx.drawImage(weaponImg, -ws * 0.5, -ws * 0.5, ws, ws);
    } else {
      // Idle / Walking dynamic floating spirit-weapon with stride counter-swing & seamless glow!
      const walkSwingX = moving ? Math.sin(motion.walkCycle) * 5 : 0;
      const wx = sideSign * 28 + walkSwingX;
      const wy = idleHoverY;
      ctx.translate(wx, wy);
      ctx.rotate(sideSign * (0.28 + Math.sin(time * 3.2) * 0.12 - (moving ? Math.sin(motion.walkCycle) * 0.22 : 0)));

      // Soft elemental qi medallion halo behind weapon
      ctx.fillStyle = weaponEnhance >= 10 ? 'rgba(253, 224, 71, 0.28)' : elem.glow;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      const ws = 34;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, ws * 0.44, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(weaponImg, -ws * 0.5, -ws * 0.5, ws, ws);
      ctx.restore();

      // Delicate rotating spirit ring around floating weapon
      ctx.strokeStyle = weaponEnhance >= 10 ? '#fde047' : elem.main;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(0, 0, 15.5, time * 2.2, time * 2.2 + Math.PI * 1.35);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp Nameplate above Hero
  ctx.font = 'bold 12px "Noto Serif", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.92)';
  const nameY = (player.mounted ? -80 : -70) - riderLagHop * 0.4;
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
  const seed = (enemy.uid.charCodeAt(enemy.uid.length - 1) || 1) * 0.7;
  const isBoss = enemy.tier === 'boss' || enemy.tier === 'tong_kim_general' || enemy.tier === 'loi_dai_master';
  const isElite = enemy.tier === 'elite' || enemy.tier === 'bounty' || enemy.tier === 'tong_kim_captain';
  const facingRight = Math.cos(enemy.facing) > 0.15;

  const spd = Math.hypot(enemy.vx, enemy.vy);
  const spdRatio = Math.min(1.4, spd / Math.max(1, enemy.speed));
  const moving = spdRatio > 0.08;

  // Breathing + Stride + Attack Lunge + Telegraph Tremble + Hit Recoil + Stagger Wobble
  const breath = Math.sin(time * 3.6 + seed);
  const walkCycle = time * (isBoss ? 7.5 : 10.5) + seed;
  const strideHop = moving ? Math.abs(Math.sin(walkCycle)) * (isBoss ? 6.5 : 5.2) * spdRatio : 0;

  const atkTimer = enemy.attackAnimTimer ?? 0;
  const atkSine = atkTimer > 0 ? Math.sin((1 - atkTimer / 0.28) * Math.PI) : 0;
  const lungeX = atkTimer > 0 ? Math.cos(enemy.facing) * atkSine * (isBoss ? 18 : 11) : 0;
  const lungeY = atkTimer > 0 ? Math.sin(enemy.facing) * atkSine * (isBoss ? 12 : 8) : 0;

  // Boss/Elite levitation & tremble while charging Red/Gold telegraph!
  const charging = enemy.telegraph !== null;
  const chargeLift = charging ? 7 + Math.sin(time * 24) * 2.5 : 0;
  const chargeShakeX = charging ? Math.sin(time * 48) * 3 : 0;

  // Hit knockback recoil & stagger dizzy sway
  const recoilTilt = enemy.hitFlash > 0 ? (facingRight ? -0.18 : 0.18) : 0;
  const staggerTilt = enemy.staggerTimer > 0 ? Math.sin(time * 12) * 0.16 : 0;
  const walkTilt = moving ? Math.sin(walkCycle) * 0.08 * spdRatio : breath * 0.025;
  const leanX = Math.max(-0.12, Math.min(0.12, (enemy.vx / 220) * 0.1));

  const scaleX = enemy.hitFlash > 0 ? 1.12 : moving ? 1 + Math.cos(walkCycle * 2) * 0.04 : 1 - breath * 0.02;
  const scaleY = enemy.hitFlash > 0 ? 0.9 : moving ? 1 - Math.cos(walkCycle * 2) * 0.04 : 1 + breath * 0.026;

  ctx.save();
  ctx.translate(enemy.x + lungeX + chargeShakeX, enemy.y + lungeY);

  // Ground shadow shrinking on hop/levitate
  const shadowScale = Math.max(0.72, 1 - (strideHop + chargeLift) * 0.02);
  ctx.fillStyle = 'rgba(10, 8, 6, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.75, r * 1.15 * shadowScale, r * 0.42 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boss / Elite / Ally glowing animated ground sigil
  if (isBoss) {
    const grad = ctx.createRadialGradient(0, 12, 8, 0, 12, r * 1.85);
    grad.addColorStop(0, enemy.phase === 2 ? 'rgba(239, 68, 68, 0.38)' : 'rgba(245, 158, 11, 0.34)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 12, r * 1.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = enemy.phase === 2 ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = charging ? 4 : 3;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.38, r * 0.5, 0, time * 1.8, time * 1.8 + Math.PI * 1.65);
    ctx.stroke();
  } else if (isElite) {
    ctx.strokeStyle = enemy.faction === 'ally' ? '#38bdf8' : enemy.tier === 'bounty' ? '#dc2626' : '#c084fc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.22, r * 0.46, 0, -time * 1.4, -time * 1.4 + Math.PI * 1.6);
    ctx.stroke();
  } else if (enemy.faction === 'ally') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.15, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw REAL illustrated Enemy / Boss Sprite with living transforms!
  const img = assetCache.get(resolveEnemyImagePath(enemy.spriteKey));
  const targetH = isBoss ? 128 : isElite ? 94 : 72;
  if (img) {
    ctx.save();
    ctx.translate(0, r * 0.75 - strideHop - chargeLift);
    ctx.rotate(walkTilt + leanX + recoilTilt + staggerTilt);
    ctx.scale(facingRight ? -scaleX : scaleX, scaleY);
    const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
    if (enemy.hitFlash > 0) {
      ctx.filter = 'brightness(2.15)';
    }
    ctx.drawImage(img, -targetW * 0.5, -targetH, targetW, targetH);
    ctx.restore();
  } else {
    ctx.fillStyle = elem.dark;
    ctx.beginPath();
    ctx.arc(0, -14 - strideHop, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Staggered swirling ring + orbiting dizzy stars!
  const topY = r * 0.75 - targetH - 8 - strideHop - chargeLift;
  if (enemy.staggerTimer > 0) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.45, r * 0.55, 0, time * 5.5, time * 5.5 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let s = 0; s < 3; s++) {
      const a = time * 6 + (s * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 22;
      const sy = topY - 4 + Math.sin(a) * 6;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Floating Elemental Mark Crest (bobbing smoothly!)
  if (enemy.mark) {
    const mc = ELEMENT_COLORS[enemy.mark.element];
    const markY = topY - 18 + Math.sin(time * 5 + seed) * 2.5;
    ctx.fillStyle = mc.dark;
    ctx.strokeStyle = mc.main;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, markY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = mc.badge;
    ctx.font = 'bold 11px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sym: Record<typeof enemy.mark.element, string> = { kim: '金', moc: '木', thuy: '水', hoa: '火', tho: '土' };
    ctx.fillText(sym[enemy.mark.element], 0, markY + 0.5);
  }

  // HP bar & nameplate
  if (!isBoss) {
    const bw = Math.max(44, r * 2.1);
    ctx.fillStyle = 'rgba(12, 10, 8, 0.82)';
    ctx.fillRect(-bw / 2, topY, bw, 6);
    ctx.fillStyle = enemy.faction === 'ally' ? '#38bdf8' : '#dc2626';
    ctx.fillRect(-bw / 2 + 1, topY + 1, (bw - 2) * Math.max(0, enemy.hp / enemy.maxHp), 4);

    if (isElite || enemy.faction === 'ally') {
      ctx.font = 'bold 11px "Noto Serif", serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10, 8, 6, 0.9)';
      ctx.strokeText(label, 0, topY - 8);
      ctx.fillStyle = enemy.faction === 'ally' ? '#7dd3fc' : '#fde68a';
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
  highlighted: boolean,
  playerX = 0
): void {
  const seed = npc.x * 0.03 + npc.y * 0.02;
  const breath = Math.sin(time * 2.9 + seed);
  // Subtle living idle pacing & welcoming gesture when player is close
  const idlePaceX = highlighted ? 0 : Math.sin(time * 0.85 + seed) * 6;
  const idleStepHop = highlighted ? Math.abs(Math.sin(time * 4.5)) * 2.2 : Math.abs(Math.cos(time * 1.7 + seed)) * 1.5;
  const facingLeft = highlighted ? playerX < npc.x : Math.cos(time * 0.85 + seed) < 0;

  ctx.save();
  ctx.translate(npc.x + idlePaceX, npc.y);

  // Golden Aura Pedestal
  ctx.fillStyle = 'rgba(12, 10, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 25, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = highlighted ? '#fbbf24' : 'rgba(212, 175, 106, 0.58)';
  ctx.lineWidth = highlighted ? 2.8 : 1.6;
  ctx.beginPath();
  ctx.ellipse(
    0,
    20,
    30 + (highlighted ? Math.sin(time * 7) * 3 : 0),
    11,
    0,
    time * 0.9,
    time * 0.9 + Math.PI * 1.7
  );
  ctx.stroke();

  // Role-specific animated ambient motes!
  if (npc.role === 'tho_ren') {
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.9 + i * 0.33) % 1;
      ctx.fillStyle = `rgba(251, 146, 60, ${1 - p})`;
      ctx.beginPath();
      ctx.arc(16 + Math.sin(p * 8 + i) * 7, 10 - p * 48, 2.6 * (1 - p * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (npc.role === 'chuong_mon') {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -24, 34, time * 1.2, time * 1.2 + Math.PI * 1.2);
    ctx.stroke();
  } else if (npc.role === 'duoc_su') {
    for (let i = 0; i < 2; i++) {
      const p = (time * 0.7 + i * 0.5) % 1;
      ctx.fillStyle = `rgba(52, 211, 153, ${0.9 - p})`;
      ctx.beginPath();
      ctx.arc(-14 + Math.cos(p * 6 + i) * 8, 6 - p * 42, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const img = assetCache.get(resolveEnemyImagePath(npc.sprite));
  const targetH = 84;
  if (img) {
    ctx.save();
    ctx.translate(0, 22 - idleStepHop);
    ctx.rotate(highlighted ? Math.sin(time * 4.5) * 0.045 : breath * 0.025);
    const sx = 1 - breath * 0.016;
    const sy = 1 + breath * 0.022;
    ctx.scale(facingLeft ? -sx : sx, sy);
    const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
    ctx.drawImage(img, -targetW * 0.5, -targetH, targetW, targetH);
    ctx.restore();
  }

  // Floating Role Beacon above NPC
  const iconY = -82 + Math.sin(time * 4 + seed) * 3.5;
  ctx.fillStyle = highlighted ? '#fde047' : '#f59e0b';
  ctx.font = 'bold 13px serif';
  ctx.textAlign = 'center';
  const badge =
    npc.role === 'da_tau' ? '📜' : npc.role === 'tho_ren' ? '⚒' : npc.role === 'duoc_su' ? '🏺' : npc.role === 'chuong_mon' ? '☯' : '🐎';
  ctx.fillText(badge, 0, iconY);

  // Ornate NPC Nameplate Banner
  ctx.font = 'bold 12px "Noto Serif", serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(12, 10, 8, 0.92)';
  ctx.strokeText(label, 0, -66);
  ctx.fillStyle = highlighted ? '#fde047' : '#fef3c7';
  ctx.fillText(label, 0, -66);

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
  const floatY = Math.sin(time * 4.5 + lt.x * 0.1) * 3;
  ctx.save();
  ctx.translate(lt.x, lt.y + floatY);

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

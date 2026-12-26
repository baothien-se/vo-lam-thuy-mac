import { MOUNTS } from '../../data/mounts';
import { SECTS } from '../../data/sects';
import type {
  EnemyEntity,
  GroundLoot,
  MapLandmark,
  NpcEntity,
  PlayerMotionState,
  PlayerState,
  Projectile,
  WorldChest,
} from '../types';
import { assetCache } from './assetLoader';
import { ELEMENT_COLORS, RARITY_COLORS } from './inkPalette';

function resolveEnemyImagePath(spriteKey: string): string {
  if (spriteKey.startsWith('hero_')) {
    return `assets/heroes/${spriteKey.slice(5)}.webp`;
  }
  return `assets/enemies/${spriteKey}.webp`;
}

/**
 * Draws a 3D-perspective skewed silhouette cast shadow + soft ambient occlusion ellipse
 * so characters feel grounded in 3D space rather than pasted flat.
 */
function draw3DGroundShadow(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  yOffset: number,
  lift: number
): void {
  const s = Math.max(0.68, 1 - lift * 0.02);
  ctx.save();
  // Soft directional cast shadow (top-left sunlight -> bottom-right cast)
  ctx.fillStyle = 'rgba(6, 4, 3, 0.34)';
  ctx.beginPath();
  ctx.ellipse(rx * 0.45, yOffset + 4, rx * 1.15 * s, ry * 0.9 * s, 0.22, 0, Math.PI * 2);
  ctx.fill();
  // Core contact occlusion shadow directly underfoot
  ctx.fillStyle = 'rgba(4, 3, 2, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, yOffset, rx * 0.92 * s, ry * 0.85 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws volumetric Level Milestone Auras (Lv 10 / 20 / 35 / 50) & Rage Overdrive
 * split into `back` (behind hero) and `front` (in front of hero) for true 3D depth!
 */
function drawMilestoneAuraLayer(
  ctx: CanvasRenderingContext2D,
  level: number,
  elemColor: string,
  elemGlow: string,
  rageActive: boolean,
  time: number,
  layer: 'back' | 'front'
): void {
  if (level < 10 && !rageActive) return;

  if (layer === 'back') {
    // Lv 20+: Rotating 3D-perspective Bát Quái / Elemental Runic Pedestal
    if (level >= 20 || rageActive) {
      ctx.save();
      ctx.translate(0, 20);
      ctx.scale(1, 0.38);
      ctx.rotate(time * (rageActive ? 2.4 : 0.95));
      const radius = level >= 50 || rageActive ? 54 : 44;
      ctx.strokeStyle = level >= 50 || rageActive ? '#fbbf24' : elemColor;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = rageActive ? 0.85 : 0.58;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner geometric octagon / trigram ticks
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (radius - 9), Math.sin(a) * (radius - 9));
        ctx.lineTo(Math.cos(a) * (radius + 3), Math.sin(a) * (radius + 3));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Lv 50+: Imperial Golden Dragon-Phoenix Radiant Halo behind shoulders
    if (level >= 50 || rageActive) {
      ctx.save();
      ctx.translate(0, -34);
      const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
      grad.addColorStop(0, rageActive ? 'rgba(239, 68, 68, 0.45)' : 'rgba(251, 191, 36, 0.38)');
      grad.addColorStop(0.6, elemGlow);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rageActive ? '#f97316' : '#fde047';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 34, -time * 1.4, -time * 1.4 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Orbiting 3D particles/petals/spirit-blades passing behind & in front of Hero!
  const orbCount = level >= 50 ? 6 : level >= 35 ? 4 : level >= 10 ? 3 : 2;
  for (let i = 0; i < orbCount; i++) {
    const angle = time * (rageActive ? 4.2 : 2.2) + (i * Math.PI * 2) / orbCount;
    const sinA = Math.sin(angle);
    const isFront = sinA >= 0;
    if ((layer === 'front' && !isFront) || (layer === 'back' && isFront)) continue;

    const ox = Math.cos(angle) * (level >= 35 ? 42 : 34);
    const oy = -22 + sinA * 14 + Math.sin(time * 3 + i) * 5;
    const depthScale = 0.72 + (sinA + 1) * 0.25;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(depthScale, depthScale);

    if (level >= 35) {
      // Orbiting 3D Spirit Sword / Lotus Shard
      ctx.rotate(angle + Math.PI * 0.5);
      ctx.fillStyle = level >= 50 || rageActive ? '#fde047' : elemColor;
      ctx.shadowColor = level >= 50 || rageActive ? '#f59e0b' : elemColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(4, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      // Lv 10..34: Orbiting glowing spirit wisps
      ctx.fillStyle = elemColor;
      ctx.shadowColor = elemColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  motion: PlayerMotionState,
  rageActive: boolean,
  time: number
): void {
  const sect = SECTS[player.sect];
  const elem = ELEMENT_COLORS[sect.element];
  const weaponEnhance = player.equipment.vu_khi?.enhanceLevel ?? 0;
  const weaponArt = player.equipment.vu_khi?.weaponArt ?? sect.defaultWeaponArt;
  const facingLeft = Math.cos(player.facing) < -0.15;
  const moving = motion.speedRatio > 0.08;

  // Flowing 3D Silk Ribbon / Speed Trail behind Hero in world coordinates
  if (motion.trail.length > 1) {
    ctx.save();
    for (let i = 0; i < motion.trail.length - 1; i++) {
      const p1 = motion.trail[i];
      const p2 = motion.trail[i + 1];
      const alpha = Math.max(0, (1 - p1.age / 0.45) * (rageActive ? 0.55 : 0.34));
      ctx.strokeStyle = rageActive ? '#fbbf24' : elem.main;
      ctx.lineWidth = Math.max(2, (1 - i / motion.trail.length) * (player.mounted ? 14 : 10));
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - 12);
      ctx.lineTo(p2.x, p2.y - 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Organic breathing & fluid locomotion physics
  const breath = Math.sin(time * 3.4);
  const strideHop = moving ? Math.abs(Math.sin(motion.walkCycle)) * (player.mounted ? 8.0 : 6.2) : 0;
  const strideTilt = moving ? Math.sin(motion.walkCycle) * (player.mounted ? 0.1 : 0.075) : breath * 0.018;
  const leanX = Math.max(-0.15, Math.min(0.15, (motion.vx / 280) * 0.13));

  const isAttacking = motion.attackAnimTimer > 0;
  const atkProg = isAttacking ? 1 - motion.attackAnimTimer / Math.max(0.05, motion.attackAnimDuration) : 0;
  const atkSine = isAttacking ? Math.sin(atkProg * Math.PI) : 0;
  const lungeX = isAttacking ? Math.cos(motion.attackAnimAngle) * atkSine * 14 : 0;
  const lungeY = isAttacking ? Math.sin(motion.attackAnimAngle) * atkSine * 10 : 0;

  const scaleX = moving
    ? 1 + Math.cos(motion.walkCycle * 2) * 0.045
    : 1 - breath * 0.018 + atkSine * 0.07;
  const scaleY = moving
    ? 1 - Math.cos(motion.walkCycle * 2) * 0.045
    : 1 + breath * 0.025 - atkSine * 0.045;

  ctx.save();
  ctx.translate(player.x + lungeX, player.y + lungeY);

  // 3D Ground Cast Shadow
  draw3DGroundShadow(ctx, player.mounted ? 36 : 25, player.mounted ? 13 : 9.5, 22, strideHop);

  // Back-Layer 3D Level Milestone Aura & Pedestal
  drawMilestoneAuraLayer(ctx, player.level, elem.main, elem.glow, rageActive, time, 'back');

  // Level-Up Pillar of Golden Sky-Light!
  if (motion.levelUpPillarTimer > 0) {
    const pAlpha = Math.min(1, motion.levelUpPillarTimer / 0.8);
    ctx.save();
    ctx.globalAlpha = pAlpha * 0.72;
    const beamGrad = ctx.createLinearGradient(0, 26, 0, -240);
    beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.9)');
    beamGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.45)');
    beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(-34, -240, 68, 266);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 20, 48 + Math.sin(time * 12) * 8, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Enhanced weapon radiant aura (+7 / +10 / +13 / +15)
  if (weaponEnhance >= 7) {
    const auraR = weaponEnhance >= 13 ? 48 : weaponEnhance >= 10 ? 41 : 34;
    const grad = ctx.createRadialGradient(0, -10, 6, 0, -10, auraR);
    grad.addColorStop(0, weaponEnhance >= 13 ? 'rgba(251, 191, 36, 0.38)' : elem.glow);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -10, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden Bell shield bubble
  if (player.shield > 0) {
    ctx.strokeStyle = '#f4c542';
    ctx.fillStyle = 'rgba(244, 197, 66, 0.14)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -10, 46 + Math.sin(time * 8) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Counter-buff crimson ring
  if (player.counterBuffTimer > 0) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 20, 38 + Math.sin(time * 14) * 3, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw Animated Mount underneath hero (independent galloping heave & rim light)
  let heroYOffset = 0;
  if (player.mounted && player.activeMount && MOUNTS[player.activeMount]) {
    const mountImg = assetCache.get(MOUNTS[player.activeMount].image);
    heroYOffset = -20;
    if (mountImg) {
      ctx.save();
      ctx.translate(0, 22 - strideHop);
      ctx.rotate(moving ? Math.sin(motion.walkCycle) * 0.12 + leanX : breath * 0.025);
      ctx.scale(facingLeft ? -scaleX : scaleX, scaleY);
      ctx.shadowColor = elem.main;
      ctx.shadowBlur = 12;
      const mw = 102;
      const mh = (mountImg.naturalHeight / mountImg.naturalWidth) * mw;
      ctx.drawImage(mountImg, -mw * 0.5, -mh + 4, mw, mh);
      ctx.restore();
    }
  }

  // Draw 3D-Rim-Lit Illustrated Hero Sprite
  const heroImg = assetCache.get(sect.heroSprite);
  const riderLagHop = player.mounted && moving ? Math.abs(Math.sin(motion.walkCycle - 0.45)) * 6.8 : strideHop;
  if (heroImg) {
    ctx.save();
    ctx.translate(0, 22 + heroYOffset - riderLagHop);
    ctx.rotate(strideTilt * 0.75 + leanX + (isAttacking ? (facingLeft ? -0.15 : 0.15) * atkSine : 0));
    ctx.scale(facingLeft ? -scaleX : scaleX, scaleY);
    // Volumetric rim-light glow giving 3D figure separation from the terrain!
    ctx.shadowColor = rageActive ? '#fbbf24' : elem.main;
    ctx.shadowBlur = rageActive ? 20 : player.level >= 20 ? 14 : 8;
    const targetH = player.mounted ? 80 : 92;
    const targetW = (heroImg.naturalWidth / heroImg.naturalHeight) * targetH;
    ctx.drawImage(heroImg, -targetW * 0.5, -targetH + 2, targetW, targetH);
    ctx.restore();
  }

  // Draw ANIMATED SPIRIT-WEAPON floating/slashing with glowing crescent smear!
  const weaponImg = assetCache.get(`assets/weapons/${weaponArt}.webp`);
  if (weaponImg) {
    ctx.save();
    const idleHoverY = -30 + heroYOffset - riderLagHop * 0.7 + Math.sin(time * 4.5) * 4.5;
    const sideSign = facingLeft ? -1 : 1;

    if (isAttacking) {
      const isSpin = motion.attackAnimSlot === 'ult' || motion.attackAnimSlot === 's2';
      const swingAngle = isSpin
        ? motion.attackAnimAngle + atkProg * Math.PI * 2.3
        : motion.attackAnimAngle - 1.3 + atkProg * 2.65;
      const reach = isSpin ? 50 : 45 + atkSine * 16;
      const wx = Math.cos(swingAngle) * reach;
      const wy = -18 + Math.sin(swingAngle) * reach * 0.78;

      // Multi-layer elemental crescent smear
      ctx.strokeStyle = weaponEnhance >= 10 || rageActive ? '#fde047' : elem.main;
      ctx.lineWidth = motion.attackAnimSlot === 'ult' ? 11 : 6.5;
      ctx.globalAlpha = Math.max(0, (1 - atkProg) * 0.9);
      ctx.beginPath();
      ctx.arc(0, -18, reach * 0.92, swingAngle - 1.05, swingAngle);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -18, reach * 0.96, swingAngle - 0.85, swingAngle);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.translate(wx, wy);
      ctx.rotate(swingAngle + Math.PI * 0.25);
      const ws = motion.attackAnimSlot === 'ult' ? 50 : 42;
      ctx.beginPath();
      ctx.arc(0, 0, ws * 0.45, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(weaponImg, -ws * 0.5, -ws * 0.5, ws, ws);
    } else {
      const walkSwingX = moving ? Math.sin(motion.walkCycle) * 5.5 : 0;
      const wx = sideSign * 31 + walkSwingX;
      const wy = idleHoverY;
      ctx.translate(wx, wy);
      ctx.rotate(sideSign * (0.28 + Math.sin(time * 3.2) * 0.12 - (moving ? Math.sin(motion.walkCycle) * 0.24 : 0)));

      ctx.fillStyle = weaponEnhance >= 10 || rageActive ? 'rgba(253, 224, 71, 0.3)' : elem.glow;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      const ws = 36;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, ws * 0.44, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(weaponImg, -ws * 0.5, -ws * 0.5, ws, ws);
      ctx.restore();

      ctx.strokeStyle = weaponEnhance >= 10 || rageActive ? '#fde047' : elem.main;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(0, 0, 16.5, time * 2.4, time * 2.4 + Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Front-Layer 3D Level Milestone Orbitals
  drawMilestoneAuraLayer(ctx, player.level, elem.main, elem.glow, rageActive, time, 'front');

  // Crisp Nameplate + Level Badge above Hero
  ctx.font = 'bold 13px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = 'rgba(8, 6, 5, 0.94)';
  const nameY = (player.mounted ? -86 : -76) - riderLagHop * 0.4;
  const fullLabel = `[Lv.${player.level}] ${player.name}`;
  ctx.strokeText(fullLabel, 0, nameY);
  ctx.fillStyle = rageActive ? '#fde047' : '#fef3c7';
  ctx.fillText(fullLabel, 0, nameY);

  ctx.restore();
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  enemy: EnemyEntity,
  time: number,
  label: string,
  isTargeted = false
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

  const breath = Math.sin(time * 3.6 + seed);
  const walkCycle = time * (isBoss ? 7.5 : 10.5) + seed;
  const strideHop = moving ? Math.abs(Math.sin(walkCycle)) * (isBoss ? 7.0 : 5.5) * spdRatio : 0;

  const atkTimer = enemy.attackAnimTimer ?? 0;
  const atkSine = atkTimer > 0 ? Math.sin((1 - atkTimer / 0.28) * Math.PI) : 0;
  const lungeX = atkTimer > 0 ? Math.cos(enemy.facing) * atkSine * (isBoss ? 20 : 12) : 0;
  const lungeY = atkTimer > 0 ? Math.sin(enemy.facing) * atkSine * (isBoss ? 14 : 9) : 0;

  const charging = enemy.telegraph !== null;
  const chargeLift = charging ? 9 + Math.sin(time * 24) * 2.8 : 0;
  const chargeShakeX = charging ? Math.sin(time * 48) * 3.2 : 0;

  const recoilTilt = enemy.hitFlash > 0 ? (facingRight ? -0.18 : 0.18) : 0;
  const staggerTilt = enemy.staggerTimer > 0 ? Math.sin(time * 12) * 0.16 : 0;
  const walkTilt = moving ? Math.sin(walkCycle) * 0.085 * spdRatio : breath * 0.025;
  const leanX = Math.max(-0.13, Math.min(0.13, (enemy.vx / 220) * 0.11));

  const scaleX = enemy.hitFlash > 0 ? 1.13 : moving ? 1 + Math.cos(walkCycle * 2) * 0.042 : 1 - breath * 0.02;
  const scaleY = enemy.hitFlash > 0 ? 0.89 : moving ? 1 - Math.cos(walkCycle * 2) * 0.042 : 1 + breath * 0.026;

  ctx.save();
  ctx.translate(enemy.x + lungeX + chargeShakeX, enemy.y + lungeY);

  // 3D Ground Cast Shadow
  draw3DGroundShadow(ctx, r * 1.15, r * 0.42, r * 0.75, strideHop + chargeLift);

  // Classic VLCM Luminous Cyan-Blue Target Lock Ring underfoot!
  if (isTargeted) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.74, r * 1.45, r * 0.56, 0, time * 2.5, time * 2.5 + Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
  }

  // Boss / Elite / Ally 3D perspective ground sigil
  if (isBoss) {
    const grad = ctx.createRadialGradient(0, 12, 8, 0, 12, r * 1.95);
    grad.addColorStop(0, enemy.phase === 2 ? 'rgba(239, 68, 68, 0.42)' : 'rgba(245, 158, 11, 0.36)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 12, r * 1.95, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, r * 0.72);
    ctx.scale(1, 0.38);
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = enemy.phase === 2 ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = charging ? 4.5 : 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (isElite) {
    ctx.strokeStyle = enemy.faction === 'ally' ? '#38bdf8' : enemy.tier === 'bounty' ? '#dc2626' : '#c084fc';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.28, r * 0.48, 0, -time * 1.5, -time * 1.5 + Math.PI * 1.65);
    ctx.stroke();
  } else if (enemy.faction === 'ally') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.15, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw 3D-Rim-Lit Illustrated Enemy / Boss Sprite
  const img = assetCache.get(resolveEnemyImagePath(enemy.spriteKey));
  const targetH = isBoss ? 136 : isElite ? 98 : 76;
  if (img) {
    ctx.save();
    ctx.translate(0, r * 0.75 - strideHop - chargeLift);
    ctx.rotate(walkTilt + leanX + recoilTilt + staggerTilt);
    ctx.scale(facingRight ? -scaleX : scaleX, scaleY);
    ctx.shadowColor = isBoss ? (enemy.phase === 2 ? '#ef4444' : '#f59e0b') : elem.main;
    ctx.shadowBlur = isBoss ? 18 : isElite ? 12 : 6;
    const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
    if (enemy.hitFlash > 0) {
      ctx.filter = 'brightness(2.2)';
    }
    ctx.drawImage(img, -targetW * 0.5, -targetH, targetW, targetH);
    ctx.restore();
  }

  // Staggered swirling ring + orbiting stars
  const topY = r * 0.75 - targetH - 10 - strideHop - chargeLift;
  if (enemy.staggerTimer > 0) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 1.48, r * 0.56, 0, time * 5.5, time * 5.5 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let s = 0; s < 3; s++) {
      const a = time * 6 + (s * Math.PI * 2) / 3;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 24, topY - 4 + Math.sin(a) * 6, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Floating Elemental Mark Crest
  if (enemy.mark) {
    const mc = ELEMENT_COLORS[enemy.mark.element];
    const markY = topY - 22 + Math.sin(time * 5 + seed) * 2.5;
    ctx.fillStyle = mc.dark;
    ctx.strokeStyle = mc.main;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, markY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = mc.badge;
    ctx.font = 'bold 12px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sym: Record<typeof enemy.mark.element, string> = { kim: '金', moc: '木', thuy: '水', hoa: '火', tho: '土' };
    ctx.fillText(sym[enemy.mark.element], 0, markY + 0.5);
  }

  // HP bar & Level Nameplate
  if (!isBoss) {
    const bw = Math.max(54, r * 2.3);
    ctx.fillStyle = 'rgba(12, 10, 8, 0.85)';
    ctx.fillRect(-bw / 2, topY, bw, 7);
    ctx.fillStyle = enemy.faction === 'ally' ? '#38bdf8' : isElite ? '#c084fc' : '#dc2626';
    ctx.fillRect(-bw / 2 + 1, topY + 1, (bw - 2) * Math.max(0, enemy.hp / enemy.maxHp), 5);

    ctx.font = `bold ${isElite ? 12 : 11}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(10, 8, 6, 0.92)';
    const mobTitle = `${label} [LV.${enemy.level}]`;
    ctx.strokeText(mobTitle, 0, topY - 6);
    ctx.fillStyle = enemy.faction === 'ally' ? '#7dd3fc' : isElite ? '#fde047' : '#86efac';
    ctx.fillText(mobTitle, 0, topY - 6);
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
  const idlePaceX = highlighted ? 0 : Math.sin(time * 0.85 + seed) * 7;
  const idleStepHop = highlighted ? Math.abs(Math.sin(time * 4.5)) * 2.5 : Math.abs(Math.cos(time * 1.7 + seed)) * 1.6;
  const facingLeft = highlighted ? playerX < npc.x : Math.cos(time * 0.85 + seed) < 0;

  ctx.save();
  ctx.translate(npc.x + idlePaceX, npc.y);

  draw3DGroundShadow(ctx, 26, 10, 20, idleStepHop);

  ctx.strokeStyle = highlighted ? '#fbbf24' : 'rgba(218, 178, 106, 0.65)';
  ctx.lineWidth = highlighted ? 3 : 1.8;
  ctx.beginPath();
  ctx.ellipse(
    0,
    20,
    32 + (highlighted ? Math.sin(time * 7) * 3 : 0),
    12,
    0,
    time * 0.9,
    time * 0.9 + Math.PI * 1.7
  );
  ctx.stroke();

  // Role-specific animated ambient motes
  if (npc.role === 'tho_ren') {
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.95 + i * 0.25) % 1;
      ctx.fillStyle = `rgba(251, 146, 60, ${1 - p})`;
      ctx.beginPath();
      ctx.arc(16 + Math.sin(p * 8 + i) * 8, 10 - p * 54, 2.8 * (1 - p * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (npc.role === 'chuong_mon') {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -28, 38, time * 1.3, time * 1.3 + Math.PI * 1.3);
    ctx.stroke();
  } else if (npc.role === 'duoc_su') {
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.72 + i * 0.33) % 1;
      ctx.fillStyle = `rgba(52, 211, 153, ${0.9 - p})`;
      ctx.beginPath();
      ctx.arc(-14 + Math.cos(p * 6 + i) * 9, 6 - p * 46, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const img = assetCache.get(resolveEnemyImagePath(npc.sprite));
  const targetH = 90;
  if (img) {
    ctx.save();
    ctx.translate(0, 22 - idleStepHop);
    ctx.rotate(highlighted ? Math.sin(time * 4.5) * 0.045 : breath * 0.025);
    const sx = 1 - breath * 0.016;
    const sy = 1 + breath * 0.022;
    ctx.scale(facingLeft ? -sx : sx, sy);
    ctx.shadowColor = highlighted ? '#fbbf24' : 'rgba(245, 200, 120, 0.5)';
    ctx.shadowBlur = highlighted ? 16 : 8;
    const targetW = (img.naturalWidth / img.naturalHeight) * targetH;
    ctx.drawImage(img, -targetW * 0.5, -targetH, targetW, targetH);
    ctx.restore();
  }

  const iconY = -90 + Math.sin(time * 4 + seed) * 3.8;
  ctx.font = 'bold 15px serif';
  ctx.textAlign = 'center';
  const badge =
    npc.role === 'da_tau' ? '📜' : npc.role === 'tho_ren' ? '⚒' : npc.role === 'duoc_su' ? '🏺' : npc.role === 'chuong_mon' ? '☯' : '🐎';
  ctx.fillText(badge, 0, iconY);

  ctx.font = 'bold 13px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.94)';
  ctx.strokeText(label, 0, -72);
  ctx.fillStyle = highlighted ? '#fde047' : '#fef3c7';
  ctx.fillText(label, 0, -72);

  ctx.restore();
}

export function drawWorldChest(ctx: CanvasRenderingContext2D, ch: WorldChest, time: number): void {
  if (ch.opened) return;
  const isGold = ch.tier === 'gold';
  const bob = Math.sin(time * 4 + ch.x) * 2.5;
  ctx.save();
  ctx.translate(ch.x, ch.y);

  // Light shaft
  const grad = ctx.createLinearGradient(0, 0, 0, -82);
  grad.addColorStop(0, isGold ? 'rgba(251, 191, 36, 0.55)' : 'rgba(56, 189, 248, 0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-16, -82, 32, 82);

  draw3DGroundShadow(ctx, 22, 9, 14, 0);

  // 3D-shaded chest box
  ctx.translate(0, bob);
  ctx.fillStyle = isGold ? '#92400e' : '#57341e';
  ctx.strokeStyle = isGold ? '#fde047' : '#d6b47c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-20, -18, 40, 28, 6);
  ctx.fill();
  ctx.stroke();

  // Golden clasp & lid seam
  ctx.fillStyle = isGold ? '#facc15' : '#e7c68b';
  ctx.fillRect(-20, -6, 40, 4);
  ctx.beginPath();
  ctx.roundRect(-5, -9, 10, 10, 2);
  ctx.fill();

  ctx.restore();
}

export function drawLandmark(ctx: CanvasRenderingContext2D, lm: MapLandmark, time: number): void {
  ctx.save();
  ctx.translate(lm.x, lm.y);

  if (lm.kind === 'lantern') {
    // Warm flickering ambient lantern light pool + drifting golden fireflies (blends seamlessly with painted art)
    const flicker = 0.85 + Math.sin(time * 8.5 + lm.x) * 0.15;
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 115 * flicker);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
    glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.14)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 115 * flicker, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      const a = time * 1.4 + i * 1.6 + lm.x;
      const fx = Math.cos(a) * (18 + i * 9);
      const fy = Math.sin(a * 1.3) * 18 - 10;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lm.kind === 'pond') {
    const grad = ctx.createRadialGradient(0, 0, 14, 0, 0, 110);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    grad.addColorStop(0.65, 'rgba(14, 116, 144, 0.18)');
    grad.addColorStop(1, 'rgba(14, 116, 144, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 112, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 2; i++) {
      const rProg = (time * 0.38 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - rProg) * 0.45})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16 + rProg * 76, 9 + rProg * 40, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (lm.kind === 'shrine' || lm.kind === 'gate') {
    // Rotating 3D-perspective golden martial rune seal on the ground + rising incense sparks
    ctx.save();
    ctx.scale(1, 0.44);
    ctx.rotate(time * 0.42);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.48)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (let i = 0; i < 4; i++) {
      const p = (time * 0.55 + i * 0.25) % 1;
      ctx.fillStyle = `rgba(253, 224, 71, ${(1 - p) * 0.7})`;
      ctx.beginPath();
      ctx.arc(Math.sin(p * 6 + i * 2) * 26, -p * 68, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lm.kind === 'camp') {
    // Warm crackling campfire radial light + rising embers
    const f = 0.86 + Math.sin(time * 13 + lm.y) * 0.14;
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 96 * f);
    grad.addColorStop(0, 'rgba(249, 115, 22, 0.46)');
    grad.addColorStop(0.55, 'rgba(234, 88, 12, 0.16)');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 96 * f, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 5; i++) {
      const p = (time * 0.9 + i * 0.2) % 1;
      ctx.fillStyle = `rgba(251, 146, 60, ${1 - p})`;
      ctx.beginPath();
      ctx.arc(Math.sin(p * 10 + i) * 14, -p * 52, 2.5 * (1 - p * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lm.kind === 'blossom') {
    // Soft drifting peach-blossom petals swirling in breeze (no cartoon tree shapes!)
    for (let i = 0; i < 6; i++) {
      const p = (time * 0.35 + i * 0.17) % 1;
      const px = Math.sin(time * 1.4 + i * 1.9) * 52;
      const py = -55 + p * 85;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 2 + i);
      ctx.fillStyle = `rgba(249, 168, 212, ${Math.sin(p * Math.PI) * 0.75})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (lm.kind === 'crystal') {
    // Luminous glacial qi mist + floating ice sparkles
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 92);
    grad.addColorStop(0, 'rgba(125, 211, 252, 0.42)');
    grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.14)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = time * 1.6 + i * 1.57;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 26, Math.sin(a) * 14 - 8, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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
    const grad = ctx.createLinearGradient(0, 0, 0, -72);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.68;
    ctx.fillRect(-6, -72, 12, 72);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = color;
  ctx.strokeStyle = '#1b1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, (lt.kind === 'silver' ? 6.5 : 9.5) * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

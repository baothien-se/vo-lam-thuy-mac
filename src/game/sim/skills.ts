import { SECTS } from '../../data/sects';
import type { Element, GameEvent, SkillSlot, WorldState } from '../types';
import {
  applyPlayerHitToEnemy,
  dist,
  nextUid,
  tryPerfectDodge,
} from './combat';
import { hasManualEquipped } from './stats';

export function executePlayerDash(
  world: WorldState,
  dirX: number,
  dirY: number,
  events: GameEvent[]
): boolean {
  const p = world.player;
  if (p.dashCharges <= 0 || p.dashTimer > 0) return false;

  const len = Math.hypot(dirX, dirY);
  const dx = len > 0.05 ? dirX / len : Math.cos(p.facing);
  const dy = len > 0.05 ? dirY / len : Math.sin(p.facing);

  p.dashCharges -= 1;
  p.dashTimer = 0.2;
  p.invulnTimer = 0.26;
  p.dashDirX = dx;
  p.dashDirY = dy;
  p.facing = Math.atan2(dy, dx);

  const startX = p.x;
  const startY = p.y;

  // Check Perfect Dodge BEFORE moving out of the red telegraph
  tryPerfectDodge(world, events);

  const sectElem = SECTS[p.sect].element;
  events.push({ type: 'dash', x: startX, y: startY, dx, dy, element: sectElem });

  // Thái Cực Tâm Kinh: dash leaves an explosive Earth Tai Chi afterimage
  if (hasManualEquipped(p, 'thai_cuc')) {
    world.hazards.push({
      uid: nextUid('hz'),
      owner: 'player',
      x: startX,
      y: startY,
      radius: 95,
      element: 'tho',
      dps: world.derived.atk * 0.9,
      tickTimer: 0.05,
      remaining: 0.9,
      maxRemaining: 0.9,
      kind: 'taichi',
    });
    for (const e of world.enemies) {
      if (e.faction === 'enemy' && e.hp > 0 && dist(startX, startY, e.x, e.y) <= 100) {
        applyPlayerHitToEnemy(
          world,
          e,
          {
            element: 'tho',
            damage: world.derived.atk * 1.15,
            postureDamage: 18,
            interrupt: false,
            stunDuration: 0.8,
          },
          events
        );
      }
    }
  }

  // Lăng Ba Vi Bộ: dash leaves a frost water trail
  if (hasManualEquipped(p, 'lang_ba')) {
    world.hazards.push({
      uid: nextUid('hz'),
      owner: 'player',
      x: startX,
      y: startY,
      radius: 75,
      element: 'thuy',
      dps: world.derived.atk * 0.45,
      tickTimer: 0.1,
      remaining: 2.2,
      maxRemaining: 2.2,
      kind: 'frost_trail',
      slowAmount: 0.3,
    });
  }

  return true;
}

export function executePlayerSkill(
  world: WorldState,
  slot: SkillSlot,
  aimAngle: number,
  events: GameEvent[]
): boolean {
  const p = world.player;
  const sect = SECTS[p.sect];
  const skill = sect.skills[slot];

  if (p.cooldowns[slot] > 0) return false;
  if (p.mp < skill.mpCost) return false;

  p.mp = Math.max(0, p.mp - skill.mpCost);
  p.facing = aimAngle;

  // Trigger fluid weapon & hero attack animation
  const animDur = slot === 'ult' ? 0.52 : slot === 's2' ? 0.42 : slot === 's1' ? 0.36 : 0.26;
  world.playerMotion.attackAnimDuration = animDur;
  world.playerMotion.attackAnimTimer = animDur;
  world.playerMotion.attackAnimSlot = slot;
  world.playerMotion.attackAnimAngle = aimAngle;

  const cdScale = slot === 'basic' ? 1 / world.derived.attackSpeed : 1 - world.derived.cdReduction;
  p.cooldowns[slot] = Math.max(0.18, skill.cooldown * cdScale);

  let comboMult = 1.0;
  let isThirdBasic = false;
  if (slot === 'basic') {
    p.comboStep = (p.comboStep % 3) + 1;
    p.comboResetTimer = 1.6;
    isThirdBasic = p.comboStep === 3;
    comboMult = isThirdBasic ? 1.32 : p.comboStep === 2 ? 1.1 : 1.0;
    p.mp = Math.min(world.derived.maxMp, p.mp + 7);
  }

  // Secondary element & skill modifiers from equipped Manuals (Bí Kíp)
  let secondaryElement: Element | undefined;
  let extraLifesteal = 0;
  let extraSlow = 0;

  if (hasManualEquipped(p, 'han_bang') && (slot === 's1' || isThirdBasic)) {
    secondaryElement = 'thuy';
    extraSlow = 0.25;
  }
  if (hasManualEquipped(p, 'quy_hoa') && slot === 'basic') {
    secondaryElement = 'hoa';
  }
  if (hasManualEquipped(p, 'hap_tinh') && slot === 's2') {
    secondaryElement = 'moc';
    extraLifesteal = 0.08;
  }
  if (hasManualEquipped(p, 'cuu_duong') && slot === 's2') {
    secondaryElement = 'hoa';
  }

  const baseDamage = world.derived.atk * skill.damageMult * comboMult;

  events.push({
    type: 'skill_cast',
    sect: p.sect,
    slot,
    element: skill.element,
    x: p.x,
    y: p.y,
    angle: aimAngle,
    radius: skill.radius,
  });

  if (slot === 'ult') {
    world.cinematicFlashTimer = Math.max(world.cinematicFlashTimer, 0.24);
    world.shakeTimer = Math.max(world.shakeTimer, 0.25);
    world.shakeIntensity = Math.max(world.shakeIntensity, 8);
  }

  // Self buffs / heals / shields
  if (skill.healRatio) {
    p.hp = Math.min(world.derived.maxHp, p.hp + Math.round(world.derived.maxHp * skill.healRatio));
  }
  if (skill.shieldRatio) {
    p.shield = Math.max(p.shield, Math.round(world.derived.maxHp * skill.shieldRatio));
  }

  // Hấp Tinh Đại Pháp: pull nearby enemies toward player/target on s2
  if (hasManualEquipped(p, 'hap_tinh') && slot === 's2') {
    for (const e of world.enemies) {
      if (e.faction === 'enemy' && e.hp > 0) {
        const d = dist(p.x, p.y, e.x, e.y);
        if (d <= 220 && d > 30) {
          const pull = Math.min(85, d - 30);
          e.x -= ((e.x - p.x) / d) * pull;
          e.y -= ((e.y - p.y) / d) * pull;
        }
      }
    }
  }

  // Cửu Dương Thần Công: ignite ground on s2
  if (hasManualEquipped(p, 'cuu_duong') && slot === 's2') {
    world.hazards.push({
      uid: nextUid('hz'),
      owner: 'player',
      x: p.x,
      y: p.y,
      radius: 135,
      element: 'hoa',
      dps: world.derived.atk * 0.5,
      tickTimer: 0.1,
      remaining: 3.0,
      maxRemaining: 3.0,
      kind: 'magma',
    });
  }

  // Độc Cô Cửu Kiếm: fire extra piercing Metal sword wave on s1
  if (hasManualEquipped(p, 'doc_co') && slot === 's1') {
    world.projectiles.push({
      uid: nextUid('proj'),
      owner: 'player',
      x: p.x + Math.cos(aimAngle) * 24,
      y: p.y + Math.sin(aimAngle) * 24,
      vx: Math.cos(aimAngle) * 520,
      vy: Math.sin(aimAngle) * 520,
      radius: 24,
      element: 'kim',
      damage: world.derived.atk * 1.1,
      postureDamage: 24,
      interrupt: false,
      piercing: true,
      hitIds: [],
      lifetime: 0.65,
      maxLifetime: 0.65,
      style: 'sword',
    });
  }

  // Execute core shape
  switch (skill.shape) {
    case 'arc': {
      const arcHalf = slot === 's1' ? Math.PI * 0.65 : Math.PI * 0.45;
      for (const e of world.enemies) {
        if (e.faction !== 'enemy' || e.hp <= 0) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        if (d > skill.range + e.radius) continue;
        const ang = Math.atan2(e.y - p.y, e.x - p.x);
        let diff = ang - aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= arcHalf || d < 42) {
          applyPlayerHitToEnemy(
            world,
            e,
            {
              element: skill.element,
              secondaryElement,
              damage: baseDamage,
              postureDamage: skill.postureDamage,
              interrupt: skill.interrupt,
              lifestealBonus: extraLifesteal,
              slowAmount: extraSlow,
            },
            events
          );
        }
      }
      break;
    }

    case 'self_aoe': {
      for (const e of world.enemies) {
        if (e.faction !== 'enemy' || e.hp <= 0) continue;
        if (dist(p.x, p.y, e.x, e.y) <= skill.radius + e.radius) {
          applyPlayerHitToEnemy(
            world,
            e,
            {
              element: skill.element,
              secondaryElement,
              damage: baseDamage,
              postureDamage: skill.postureDamage,
              interrupt: skill.interrupt,
              lifestealBonus: extraLifesteal,
              slowAmount: skill.element === 'thuy' ? 0.35 : extraSlow,
              stunDuration: p.sect === 'vo_dang' && slot === 's2' ? 1.1 : undefined,
            },
            events
          );
        }
      }
      if (p.sect === 'vo_dang' && slot === 's2') {
        world.hazards.push({
          uid: nextUid('hz'),
          owner: 'player',
          x: p.x,
          y: p.y,
          radius: 135,
          element: 'tho',
          dps: world.derived.atk * 0.45,
          tickTimer: 0.25,
          remaining: 2.5,
          maxRemaining: 2.5,
          kind: 'sword_array',
        });
      }
      if (p.sect === 'nga_mi' && slot === 'ult') {
        world.hazards.push({
          uid: nextUid('hz'),
          owner: 'player',
          x: p.x,
          y: p.y,
          radius: 185,
          element: 'thuy',
          dps: world.derived.atk * 0.55,
          tickTimer: 0.25,
          remaining: 3.2,
          maxRemaining: 3.2,
          kind: 'lotus',
          slowAmount: 0.4,
        });
      }
      break;
    }

    case 'circle': {
      const targetX = p.x + Math.cos(aimAngle) * Math.min(skill.range, 160);
      const targetY = p.y + Math.sin(aimAngle) * Math.min(skill.range, 160);
      for (const e of world.enemies) {
        if (e.faction !== 'enemy' || e.hp <= 0) continue;
        if (dist(targetX, targetY, e.x, e.y) <= skill.radius + e.radius) {
          applyPlayerHitToEnemy(
            world,
            e,
            {
              element: skill.element,
              secondaryElement,
              damage: baseDamage,
              postureDamage: skill.postureDamage,
              interrupt: skill.interrupt,
              lifestealBonus: extraLifesteal,
              slowAmount: p.sect === 'duong_mon' && slot === 's2' ? 0.45 : extraSlow,
              stunDuration: slot === 'ult' ? 1.2 : undefined,
            },
            events
          );
        }
      }
      if (p.sect === 'duong_mon' && slot === 's2') {
        world.hazards.push({
          uid: nextUid('hz'),
          owner: 'player',
          x: targetX,
          y: targetY,
          radius: 120,
          element: 'moc',
          dps: world.derived.atk * 0.5,
          tickTimer: 0.25,
          remaining: 3.2,
          maxRemaining: 3.2,
          kind: 'trap',
          slowAmount: 0.4,
        });
      }
      break;
    }

    case 'projectile': {
      const speed = p.sect === 'duong_mon' ? 560 : 440;
      const style = p.sect === 'duong_mon' ? 'dart' : p.sect === 'nga_mi' ? 'frost' : 'sword';
      world.projectiles.push({
        uid: nextUid('proj'),
        owner: 'player',
        x: p.x + Math.cos(aimAngle) * 22,
        y: p.y + Math.sin(aimAngle) * 22,
        vx: Math.cos(aimAngle) * speed,
        vy: Math.sin(aimAngle) * speed,
        radius: skill.radius,
        element: skill.element,
        secondaryElement,
        damage: baseDamage,
        postureDamage: skill.postureDamage,
        interrupt: skill.interrupt,
        piercing: slot === 's1',
        hitIds: [],
        lifetime: skill.range / speed,
        maxLifetime: skill.range / speed,
        style,
      });
      break;
    }

    case 'fan': {
      const count = slot === 'ult' ? 3 : 5;
      const spread = slot === 'ult' ? 0.52 : 0.62;
      const speed = slot === 'ult' ? 420 : 530;
      const style = p.sect === 'cai_bang' ? 'dragon' : 'dart';
      for (let i = 0; i < count; i++) {
        const offset = (i / (count - 1) - 0.5) * spread;
        const a = aimAngle + offset;
        world.projectiles.push({
          uid: nextUid('proj'),
          owner: 'player',
          x: p.x + Math.cos(a) * 24,
          y: p.y + Math.sin(a) * 24,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          radius: skill.radius,
          element: skill.element,
          secondaryElement,
          damage: baseDamage,
          postureDamage: skill.postureDamage / count,
          interrupt: skill.interrupt,
          piercing: true,
          hitIds: [],
          lifetime: skill.range / speed,
          maxLifetime: skill.range / speed,
          style,
        });
      }
      break;
    }

    case 'dash_line': {
      // Cái Bang Phi Long Tại Thiên: dash forward + spawn fiery dragon projectile
      p.x += Math.cos(aimAngle) * 70;
      p.y += Math.sin(aimAngle) * 70;
      world.projectiles.push({
        uid: nextUid('proj'),
        owner: 'player',
        x: p.x + Math.cos(aimAngle) * 20,
        y: p.y + Math.sin(aimAngle) * 20,
        vx: Math.cos(aimAngle) * 480,
        vy: Math.sin(aimAngle) * 480,
        radius: skill.radius,
        element: skill.element,
        secondaryElement,
        damage: baseDamage,
        postureDamage: skill.postureDamage,
        interrupt: skill.interrupt,
        piercing: true,
        hitIds: [],
        lifetime: 0.6,
        maxLifetime: 0.6,
        style: 'dragon',
      });
      break;
    }

    case 'barrage': {
      const enemies = world.enemies.filter((e) => e.faction === 'enemy' && e.hp > 0);
      const count = 12;
      for (let i = 0; i < count; i++) {
        const target = enemies.length > 0 ? enemies[i % enemies.length] : undefined;
        const a = aimAngle + ((i - count / 2) * 0.24);
        world.projectiles.push({
          uid: nextUid('proj'),
          owner: 'player',
          x: p.x + Math.cos(a) * 22,
          y: p.y + Math.sin(a) * 22,
          vx: Math.cos(a) * 480,
          vy: Math.sin(a) * 480,
          radius: 14,
          element: skill.element,
          secondaryElement,
          damage: baseDamage,
          postureDamage: skill.postureDamage / 4,
          interrupt: i < 3 && skill.interrupt,
          piercing: false,
          homingTargetId: target?.uid,
          hitIds: [],
          lifetime: 1.15,
          maxLifetime: 1.15,
          style: 'dart',
        });
      }
      break;
    }
  }

  return true;
}

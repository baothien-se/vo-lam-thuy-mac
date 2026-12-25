import { SECTS } from '../../data/sects';
import { BOSS_BANTERS } from '../../data/story';
import type { EnemyEntity, GameEvent, MapDef, WorldState } from '../types';
import { applyEnemyHitToPlayer, dist, isPointInTelegraph, nextUid } from './combat';
import { executePlayerDash, executePlayerSkill } from './skills';

export function resolveObstacleCollision(
  x: number,
  y: number,
  radius: number,
  map: MapDef
): { x: number; y: number } {
  let nx = Math.max(radius + 24, Math.min(map.width - radius - 24, x));
  let ny = Math.max(radius + 24, Math.min(map.height - radius - 24, y));

  for (const ob of map.obstacles) {
    const closestX = Math.max(ob.x, Math.min(nx, ob.x + ob.w));
    const closestY = Math.max(ob.y, Math.min(ny, ob.y + ob.h));
    const dx = nx - closestX;
    const dy = ny - closestY;
    const d2 = dx * dx + dy * dy;
    if (d2 < radius * radius) {
      const d = Math.sqrt(d2) || 0.001;
      const push = radius - d;
      nx += (dx / d) * push;
      ny += (dy / d) * push;
    }
  }
  return { x: nx, y: ny };
}

export function updateEnemyAI(
  world: WorldState,
  enemy: EnemyEntity,
  dt: number,
  map: MapDef,
  events: GameEvent[]
): void {
  if (enemy.hp <= 0) return;

  // Phase 2 transition & Mid-Battle Banter for ALL Chapter Bosses at <=50% HP!
  if (enemy.tier === 'boss' && enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.5) {
    enemy.phase = 2;
    if (enemy.phase2Element) {
      enemy.element = enemy.phase2Element;
    }
    enemy.atk = Math.round(enemy.atk * 1.15);
    enemy.speed = Math.round(enemy.speed * 1.1);
    world.shakeTimer = Math.max(world.shakeTimer, 0.28);
    world.shakeIntensity = Math.max(world.shakeIntensity, 9);
    events.push({ type: 'boss_spawn', nameKey: enemy.nameKey, x: enemy.x, y: enemy.y });
    const banter = BOSS_BANTERS[enemy.templateId];
    if (banter && !enemy.phaseBanterTriggered) {
      enemy.phaseBanterTriggered = true;
      events.push({
        type: 'banter',
        speakerKey: banter.speakerKey,
        portrait: banter.portrait,
        textKey: banter.phase2Key,
        tone: 'boss',
      });
    }
  }

  if (enemy.attackAnimTimer && enemy.attackAnimTimer > 0) {
    enemy.attackAnimTimer = Math.max(0, enemy.attackAnimTimer - dt);
  }
  enemy.vx = 0;
  enemy.vy = 0;

  // Update lifetime (e.g., summoned companion)
  if (enemy.lifetime !== undefined) {
    enemy.lifetime -= dt;
    if (enemy.lifetime <= 0) {
      enemy.hp = 0;
      return;
    }
  }

  // Status effects tick (DoT, stun, petrify, slow, blind)
  let immobilized = enemy.staggerTimer > 0;
  let slowFactor = 1.0;
  let blindCadence = 1.0;

  for (let i = enemy.statuses.length - 1; i >= 0; i--) {
    const s = enemy.statuses[i];
    s.remaining -= dt;
    if (s.dps && (s.kind === 'burn' || s.kind === 'poison' || s.kind === 'bleed')) {
      enemy.hp = Math.max(0, enemy.hp - s.dps * dt);
    }
    if (s.kind === 'stun' || s.kind === 'petrify') immobilized = true;
    if (s.kind === 'slow' && s.magnitude) slowFactor = Math.min(slowFactor, 1 - s.magnitude);
    if (s.kind === 'blind' && s.magnitude) blindCadence = 1 + s.magnitude;
    if (s.remaining <= 0) enemy.statuses.splice(i, 1);
  }

  if (enemy.hp <= 0) return;

  if (enemy.staggerTimer > 0) {
    enemy.staggerTimer = Math.max(0, enemy.staggerTimer - dt);
  }
  if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
  if (enemy.reactionCooldown > 0) enemy.reactionCooldown = Math.max(0, enemy.reactionCooldown - dt);
  if (enemy.mark) {
    enemy.mark.remaining -= dt;
    if (enemy.mark.remaining <= 0) enemy.mark = null;
  }

  enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt / blindCadence);
  enemy.specialCooldown = Math.max(0, enemy.specialCooldown - dt / blindCadence);

  // Active telegraph resolution
  if (enemy.telegraph) {
    if (immobilized) {
      enemy.telegraph = null;
      return;
    }
    enemy.telegraph.elapsed += dt;
    if (enemy.telegraph.elapsed >= enemy.telegraph.duration && !enemy.telegraph.resolved) {
      enemy.telegraph.resolved = true;
      const tele = enemy.telegraph;
      if (enemy.faction === 'enemy' && isPointInTelegraph(world.player.x, world.player.y, tele)) {
        applyEnemyHitToPlayer(world, enemy, enemy.atk * tele.damageMult, events);
      }
      // Also hit allied units inside Boss/General telegraph in Tong-Kim
      if (enemy.faction === 'enemy') {
        for (const ally of world.enemies) {
          if (ally.faction === 'ally' && ally.hp > 0 && isPointInTelegraph(ally.x, ally.y, tele)) {
            ally.hp = Math.max(0, ally.hp - Math.round(enemy.atk * tele.damageMult * 0.6));
          }
        }
      }
      enemy.telegraph = null;
      enemy.attackCooldown = 1.0;
    }
    return;
  }

  if (immobilized) return;

  // Choose target
  let targetX = world.player.x;
  let targetY = world.player.y;
  let targetUnit: EnemyEntity | 'player' | null = null;
  let bestDist = Infinity;

  if (enemy.faction === 'enemy') {
    const dp = dist(enemy.x, enemy.y, world.player.x, world.player.y);
    bestDist = dp;
    targetUnit = 'player';
    targetX = world.player.x;
    targetY = world.player.y;

    for (const ally of world.enemies) {
      if (ally.faction === 'ally' && ally.hp > 0) {
        const da = dist(enemy.x, enemy.y, ally.x, ally.y);
        if (da < bestDist * 0.9) {
          bestDist = da;
          targetUnit = ally;
          targetX = ally.x;
          targetY = ally.y;
        }
      }
    }
  } else {
    // Ally targets closest enemy
    for (const foe of world.enemies) {
      if (foe.faction === 'enemy' && foe.hp > 0) {
        const df = dist(enemy.x, enemy.y, foe.x, foe.y);
        if (df < bestDist) {
          bestDist = df;
          targetUnit = foe;
          targetX = foe.x;
          targetY = foe.y;
        }
      }
    }
    if (!targetUnit) {
      // Follow player or march toward center/east in Tong-Kim
      targetX = world.mapId === 'tong_kim' ? 1100 : world.player.x - 65;
      targetY = world.mapId === 'tong_kim' ? 550 : world.player.y;
      bestDist = dist(enemy.x, enemy.y, targetX, targetY);
    }
  }

  const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
  enemy.facing = angle;

  // Special Red/Gold Telegraphs for Elite / Boss / Bounty / Loi Dai Master / Tong Kim General
  const canTelegraph =
    enemy.faction === 'enemy' &&
    enemy.maxPosture > 0 &&
    enemy.specialCooldown <= 0 &&
    bestDist <= Math.max(enemy.attackRange + 90, 210);

  if (canTelegraph) {
    const useGold = Math.random() < 0.45;
    enemy.telegraph = {
      kind: useGold ? 'gold' : 'red',
      shape: useGold ? 'circle' : Math.random() < 0.55 ? 'circle' : 'cone',
      x: useGold ? enemy.x : targetX,
      y: useGold ? enemy.y : targetY,
      radius: useGold ? 155 : 120,
      angle,
      coneArc: Math.PI * 0.58,
      duration: useGold ? 1.35 : 0.95,
      elapsed: 0,
      damageMult: useGold ? 2.1 : 1.9,
      resolved: false,
    };
    enemy.specialCooldown = enemy.tier === 'boss' || enemy.tier === 'loi_dai_master' ? 4.8 : 6.5;
    return;
  }

  // Movement & Basic Attack
  if (bestDist > enemy.attackRange * 0.9) {
    const spd = enemy.speed * slowFactor;
    const vx = Math.cos(angle) * spd;
    const vy = Math.sin(angle) * spd;
    const nextPos = resolveObstacleCollision(
      enemy.x + vx * dt,
      enemy.y + vy * dt,
      enemy.radius,
      map
    );
    enemy.vx = (nextPos.x - enemy.x) / Math.max(0.001, dt);
    enemy.vy = (nextPos.y - enemy.y) / Math.max(0.001, dt);
    enemy.x = nextPos.x;
    enemy.y = nextPos.y;
  } else if (enemy.attackCooldown <= 0 && targetUnit) {
    enemy.attackCooldown = enemy.tier === 'loi_dai_master' ? 1.05 : 1.35;
    enemy.attackAnimTimer = 0.28;
    if (enemy.attackRange > 110) {
      world.projectiles.push({
        uid: nextUid('ep'),
        owner: enemy.faction === 'ally' ? 'ally' : 'enemy',
        x: enemy.x + Math.cos(angle) * 20,
        y: enemy.y + Math.sin(angle) * 20,
        vx: Math.cos(angle) * 340,
        vy: Math.sin(angle) * 340,
        radius: 12,
        element: enemy.element,
        damage: enemy.atk,
        postureDamage: 0,
        interrupt: false,
        piercing: false,
        hitIds: [],
        lifetime: 1.1,
        maxLifetime: 1.1,
        style: 'orb',
      });
    } else if (targetUnit === 'player') {
      applyEnemyHitToPlayer(world, enemy, enemy.atk, events);
    } else {
      const dmg = Math.max(4, Math.round(enemy.atk * (100 / (100 + targetUnit.def))));
      targetUnit.hp = Math.max(0, targetUnit.hp - dmg);
      targetUnit.hitFlash = 0.1;
    }
  }
}

export function runPlayerAutoCombat(
  world: WorldState,
  dt: number,
  map: MapDef,
  events: GameEvent[]
): { moveX: number; moveY: number } {
  const p = world.player;
  if (!p.autoCombat || p.manualOverrideTimer > 0 || map.safeZone) {
    return { moveX: 0, moveY: 0 };
  }

  // Auto potion usage
  if (p.hp < world.derived.maxHp * 0.45 && p.hpPotions > 0) {
    p.hpPotions -= 1;
    p.hp = Math.min(world.derived.maxHp, p.hp + Math.round(world.derived.maxHp * 0.5));
  }
  if (p.mp < world.derived.maxMp * 0.3 && p.mpPotions > 0) {
    p.mpPotions -= 1;
    p.mp = Math.min(world.derived.maxMp, p.mp + Math.round(world.derived.maxMp * 0.55));
  }

  // Find highest priority enemy (prefer Boss / Elite / General / closest)
  let target: EnemyEntity | null = null;
  let bestScore = Infinity;
  for (const e of world.enemies) {
    if (e.faction !== 'enemy' || e.hp <= 0) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    const priorityBonus =
      e.tier === 'boss' || e.tier === 'tong_kim_general' || e.tier === 'loi_dai_master'
        ? -260
        : e.tier === 'elite' || e.tier === 'bounty'
          ? -120
          : 0;
    const score = d + priorityBonus;
    if (score < bestScore) {
      bestScore = score;
      target = e;
    }
  }

  if (!target) {
    // Walk toward center of Tong-Kim or map center
    const cx = map.width * 0.5;
    const cy = map.height * 0.5;
    const d = dist(p.x, p.y, cx, cy);
    if (d > 120) {
      return { moveX: (cx - p.x) / d, moveY: (cy - p.y) / d };
    }
    return { moveX: 0, moveY: 0 };
  }

  const d = dist(p.x, p.y, target.x, target.y);
  const angle = Math.atan2(target.y - p.y, target.x - p.x);
  const sect = SECTS[p.sect];

  // Auto dodge imminent Red telegraph
  if (
    target.telegraph?.kind === 'red' &&
    target.telegraph.duration - target.telegraph.elapsed <= 0.25 &&
    isPointInTelegraph(p.x, p.y, target.telegraph) &&
    p.dashCharges > 0
  ) {
    executePlayerDash(world, -Math.cos(angle), -Math.sin(angle), events);
    return { moveX: 0, moveY: 0 };
  }

  // Auto interrupt Gold telegraph with Skill 2
  if (target.telegraph?.kind === 'gold' && d <= sect.skills.s2.range + 40 && p.cooldowns.s2 <= 0) {
    executePlayerSkill(world, 's2', angle, events);
  }

  // Cast skills in priority order
  if (d <= sect.preferredRange + 70) {
    if (p.cooldowns.ult <= 0 && (target.tier !== 'normal' || world.enemies.length >= 4)) {
      executePlayerSkill(world, 'ult', angle, events);
    } else if (p.cooldowns.s1 <= 0) {
      executePlayerSkill(world, 's1', angle, events);
    } else if (p.cooldowns.s2 <= 0 && (p.hp < world.derived.maxHp * 0.7 || target.hp > world.derived.atk * 4)) {
      executePlayerSkill(world, 's2', angle, events);
    } else if (p.cooldowns.basic <= 0) {
      executePlayerSkill(world, 'basic', angle, events);
    }
  }

  // Maintain sect preferred range
  void dt;
  if (d > sect.preferredRange + 16) {
    return { moveX: Math.cos(angle), moveY: Math.sin(angle) };
  }
  if (sect.preferredRange > 160 && d < sect.preferredRange * 0.55) {
    return { moveX: -Math.cos(angle), moveY: -Math.sin(angle) };
  }
  return { moveX: 0, moveY: 0 };
}

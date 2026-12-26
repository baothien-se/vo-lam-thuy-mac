import { SECTS } from '../../data/sects';
import type {
  Element,
  EnemyEntity,
  GameEvent,
  ReactionId,
  WorldState,
} from '../types';
import { getElementCombatModifier, resolveReaction } from './elements';
import { hasManualEquipped } from './stats';

let uidSeq = 1;
export function nextUid(prefix: string): string {
  return `${prefix}_${uidSeq++}`;
}

export function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export interface HitOptions {
  element: Element;
  secondaryElement?: Element;
  damage: number;
  postureDamage: number;
  interrupt: boolean;
  lifestealBonus?: number;
  slowAmount?: number;
  stunDuration?: number;
  isReactionDmg?: boolean;
  rng?: () => number;
}

export interface HitResult {
  dealt: number;
  crit: boolean;
  triggeredReaction: ReactionId | null;
  brokeChannel: boolean;
  killed: boolean;
}

export function addStatus(
  enemy: EnemyEntity,
  kind: EnemyEntity['statuses'][number]['kind'],
  remaining: number,
  dps?: number,
  magnitude?: number
): void {
  const existing = enemy.statuses.find((s) => s.kind === kind);
  if (existing) {
    existing.remaining = Math.max(existing.remaining, remaining);
    if (dps !== undefined) existing.dps = Math.max(existing.dps ?? 0, dps);
    if (magnitude !== undefined) existing.magnitude = Math.max(existing.magnitude ?? 0, magnitude);
  } else {
    enemy.statuses.push({ kind, remaining, dps, magnitude });
  }
}

export function tryBreakChannel(
  world: WorldState,
  enemy: EnemyEntity,
  postureBonus: number,
  events: GameEvent[]
): boolean {
  if (!enemy.telegraph || enemy.telegraph.kind !== 'gold' || enemy.telegraph.resolved) {
    return false;
  }
  enemy.telegraph = null;
  enemy.specialCooldown = Math.max(enemy.specialCooldown, 3.5);
  const addPosture = Math.max(50, postureBonus);
  enemy.posture = Math.min(enemy.maxPosture, enemy.posture + addPosture);
  const staggered = enemy.maxPosture > 0 && enemy.posture >= enemy.maxPosture;
  if (staggered) {
    enemy.staggerTimer = 3.0;
    enemy.posture = 0;
  }
  world.hitStopTimer = Math.max(world.hitStopTimer, 0.08);
  world.shakeTimer = Math.max(world.shakeTimer, 0.25);
  world.shakeIntensity = Math.max(world.shakeIntensity, 10);
  world.cinematicFlashTimer = Math.max(world.cinematicFlashTimer, 0.24);
  world.cinematicCalloutKey = 'canvas.break';
  world.player.statsTracked.breaks += 1;
  world.rage = Math.min(100, world.rage + 16);
  events.push({ type: 'break', x: enemy.x, y: enemy.y, staggered });
  return true;
}

export function applyPostureDamage(
  world: WorldState,
  enemy: EnemyEntity,
  amount: number,
  events: GameEvent[]
): void {
  if (enemy.maxPosture <= 0 || enemy.staggerTimer > 0 || amount <= 0) return;
  const bonusMult = hasManualEquipped(world.player, 'doc_co') ? 1.3 : 1.0;
  enemy.posture = Math.min(enemy.maxPosture, enemy.posture + amount * bonusMult);
  if (enemy.posture >= enemy.maxPosture) {
    enemy.staggerTimer = 3.0;
    enemy.posture = 0;
    enemy.telegraph = null;
    world.cinematicFlashTimer = Math.max(world.cinematicFlashTimer, 0.22);
    world.cinematicCalloutKey = 'canvas.break';
    world.shakeTimer = Math.max(world.shakeTimer, 0.22);
    world.shakeIntensity = Math.max(world.shakeIntensity, 9);
    events.push({ type: 'break', x: enemy.x, y: enemy.y, staggered: true });
  }
}

export function triggerElementalReaction(
  world: WorldState,
  enemy: EnemyEntity,
  reactionId: ReactionId,
  a: Element,
  b: Element,
  events: GameEvent[]
): void {
  const atk = world.derived.atk;
  world.player.statsTracked.reactions += 1;
  world.rage = Math.min(100, world.rage + 14);
  world.shakeTimer = Math.max(world.shakeTimer, 0.16);
  world.shakeIntensity = Math.max(world.shakeIntensity, 6);
  events.push({ type: 'reaction', x: enemy.x, y: enemy.y, reactionId, a, b });

  // Reaction also interrupts gold channels!
  if (enemy.telegraph?.kind === 'gold') {
    tryBreakChannel(world, enemy, 55, events);
  }

  const dealDirect = (target: EnemyEntity, rawDmg: number, elem: Element, ignoreDef = false) => {
    const defFactor = ignoreDef ? 1 : 100 / (100 + Math.max(0, target.def));
    const dmg = Math.max(1, Math.round(rawDmg * defFactor * (target.staggerTimer > 0 ? 1.45 : 1)));
    target.hp = Math.max(0, target.hp - dmg);
    target.hitFlash = 0.14;
    events.push({
      type: 'hit',
      x: target.x,
      y: target.y,
      amount: dmg,
      crit: true,
      element: elem,
      relation: 'counter',
    });
  };

  switch (reactionId) {
    case 'doc_hoa': {
      for (const e of world.enemies) {
        if (e.faction === 'enemy' && e.hp > 0 && dist(enemy.x, enemy.y, e.x, e.y) <= 135) {
          dealDirect(e, atk * 1.8, 'hoa');
          addStatus(e, 'burn', 3.0, atk * 0.32);
        }
      }
      break;
    }
    case 'toai_bang': {
      addStatus(enemy, 'armor_shred', 6.0, undefined, 0.35);
      dealDirect(enemy, atk * 1.5, 'kim', true);
      break;
    }
    case 'thach_bang': {
      const dur = enemy.tier === 'boss' ? 1.2 : 2.2;
      addStatus(enemy, 'petrify', dur);
      dealDirect(enemy, atk * 1.2, 'thuy');
      applyPostureDamage(world, enemy, 35, events);
      break;
    }
    case 'xich_diem': {
      addStatus(enemy, 'weaken', 6.0, undefined, 0.25);
      world.player.guaranteedCritTimer = Math.max(world.player.guaranteedCritTimer, 5.0);
      dealDirect(enemy, atk * 1.15, 'hoa');
      break;
    }
    case 'co_doc': {
      dealDirect(enemy, atk * 1.3, 'moc');
      world.player.hp = Math.min(world.derived.maxHp, world.player.hp + Math.round(world.derived.maxHp * 0.12));
      world.player.mp = Math.min(world.derived.maxMp, world.player.mp + 15);
      break;
    }
    case 'trong_kiem': {
      dealDirect(enemy, atk * 1.4, 'tho');
      applyPostureDamage(world, enemy, 45, events);
      break;
    }
    case 'doan_moc': {
      addStatus(enemy, 'bleed', 4.0, atk * 0.4);
      world.player.aspdBuffTimer = Math.max(world.player.aspdBuffTimer, 4.0);
      dealDirect(enemy, atk * 0.9, 'kim');
      break;
    }
    case 'han_doc': {
      addStatus(enemy, 'slow', 5.0, undefined, 0.45);
      addStatus(enemy, 'poison', 5.0, atk * 0.3);
      break;
    }
    case 'thuy_hoa': {
      for (const e of world.enemies) {
        if (e.faction === 'enemy' && e.hp > 0 && dist(enemy.x, enemy.y, e.x, e.y) <= 135) {
          dealDirect(e, atk * 1.65, 'thuy');
          addStatus(e, 'blind', 4.0, undefined, 0.3);
        }
      }
      break;
    }
    case 'dung_nham': {
      world.hazards.push({
        uid: nextUid('hz'),
        owner: 'player',
        x: enemy.x,
        y: enemy.y,
        radius: 110,
        element: 'hoa',
        dps: atk * 0.55,
        tickTimer: 0.1,
        remaining: 3.5,
        maxRemaining: 3.5,
        kind: 'magma',
      });
      break;
    }
  }
}

export function applyElementMark(
  world: WorldState,
  enemy: EnemyEntity,
  element: Element,
  events: GameEvent[]
): ReactionId | null {
  if (enemy.hp <= 0) return null;
  if (enemy.mark && enemy.mark.element !== element && enemy.reactionCooldown <= 0) {
    const reaction = resolveReaction(enemy.mark.element, element);
    if (reaction) {
      const prevElement = enemy.mark.element;
      enemy.mark = null;
      enemy.reactionCooldown = 1.5;
      triggerElementalReaction(world, enemy, reaction.id, prevElement, element, events);
      return reaction.id;
    }
  }
  enemy.mark = { element, remaining: 6.0 };
  return null;
}

export function applyPlayerHitToEnemy(
  world: WorldState,
  enemy: EnemyEntity,
  opts: HitOptions,
  events: GameEvent[]
): HitResult {
  if (enemy.hp <= 0 || enemy.faction !== 'enemy') {
    return { dealt: 0, crit: false, triggeredReaction: null, brokeChannel: false, killed: false };
  }

  const rng = opts.rng ?? Math.random;
  const mod = getElementCombatModifier(opts.element, enemy.element);
  const armorShred = enemy.statuses.find((s) => s.kind === 'armor_shred')?.magnitude ?? 0;
  const effDef = Math.max(0, enemy.def * (1 - armorShred));
  const defFactor = 100 / (100 + effDef);

  const forcedCrit = world.player.guaranteedCritTimer > 0 && !opts.isReactionDmg;
  const overdriveCrit = world.rageActiveTimer > 0 ? 0.25 : 0;
  const critChance = Math.min(0.95, world.derived.critRate + mod.critBonus + overdriveCrit);
  const crit = forcedCrit || rng() < critChance;
  if (forcedCrit) world.player.guaranteedCritTimer = 0;

  const counterBuff = world.player.counterBuffTimer > 0 ? 1.5 : 1.0;
  const staggerMult = enemy.staggerTimer > 0 ? 1.45 : 1.0;
  const comboMult = 1 + Math.min(0.25, world.comboCount * 0.01);
  const overdriveDmg = world.rageActiveTimer > 0 ? 1.35 : 1.0;
  const variance = 0.94 + rng() * 0.12;

  const dealt = Math.max(
    1,
    Math.round(
      opts.damage *
        mod.dmgMult *
        defFactor *
        (crit ? world.derived.critDmg : 1.0) *
        counterBuff *
        staggerMult *
        comboMult *
        overdriveDmg *
        variance
    )
  );

  enemy.hp = Math.max(0, enemy.hp - dealt);
  enemy.hitFlash = 0.12;
  world.targetEnemyUid = enemy.uid;
  world.comboCount += 1;
  world.comboTimer = 4.8;
  if (world.rageActiveTimer <= 0) {
    world.rage = Math.min(100, world.rage + (crit ? 6 : 4));
  }

  const totalLifesteal = world.derived.lifesteal + (opts.lifestealBonus ?? 0);
  if (totalLifesteal > 0) {
    world.player.hp = Math.min(world.derived.maxHp, world.player.hp + Math.round(dealt * totalLifesteal));
  }

  events.push({
    type: 'hit',
    x: enemy.x,
    y: enemy.y,
    amount: dealt,
    crit,
    element: opts.element,
    relation: mod.relation,
  });

  if (opts.slowAmount) addStatus(enemy, 'slow', 2.4, undefined, opts.slowAmount);
  if (opts.stunDuration) {
    addStatus(enemy, 'stun', enemy.tier === 'boss' ? opts.stunDuration * 0.45 : opts.stunDuration);
  }

  let brokeChannel = false;
  if (opts.interrupt && enemy.telegraph?.kind === 'gold') {
    brokeChannel = tryBreakChannel(world, enemy, Math.max(50, opts.postureDamage), events);
  } else {
    applyPostureDamage(world, enemy, opts.postureDamage, events);
  }

  let triggeredReaction: ReactionId | null = null;
  if (!opts.isReactionDmg && enemy.hp > 0) {
    triggeredReaction = applyElementMark(world, enemy, opts.element, events);
    if (opts.secondaryElement && opts.secondaryElement !== opts.element && enemy.hp > 0) {
      const r2 = applyElementMark(world, enemy, opts.secondaryElement, events);
      if (r2) triggeredReaction = r2;
    }
  }

  return {
    dealt,
    crit,
    triggeredReaction,
    brokeChannel,
    killed: enemy.hp <= 0,
  };
}

export function applyEnemyHitToPlayer(
  world: WorldState,
  attacker: EnemyEntity,
  rawDamage: number,
  events: GameEvent[]
): number {
  const player = world.player;
  if (player.invulnTimer > 0 || world.mapId === 'ba_lang') return 0;

  const weaken = attacker.statuses.find((s) => s.kind === 'weaken')?.magnitude ?? 0;
  const playerElem = SECTS[player.sect].element;
  const mod = getElementCombatModifier(attacker.element, playerElem);
  const defFactor = 100 / (100 + world.derived.def);
  const elemResFactor = 1 - world.derived.elemRes;

  let dmg = Math.max(
    1,
    Math.round(rawDamage * (1 - weaken) * mod.dmgMult * defFactor * elemResFactor)
  );

  if (player.shield > 0) {
    const absorbed = Math.min(player.shield, dmg);
    player.shield -= absorbed;
    dmg -= absorbed;
  }

  if (dmg > 0) {
    player.hp = Math.max(0, player.hp - dmg);
    world.shakeTimer = Math.max(world.shakeTimer, 0.12);
    world.shakeIntensity = Math.max(world.shakeIntensity, 5);
    events.push({
      type: 'hit',
      x: player.x,
      y: player.y,
      amount: dmg,
      crit: false,
      element: attacker.element,
      relation: mod.relation,
      targetIsPlayer: true,
    });
  }
  return dmg;
}

export function isPointInTelegraph(
  x: number,
  y: number,
  tele: NonNullable<EnemyEntity['telegraph']>
): boolean {
  const d = dist(tele.x, tele.y, x, y);
  if (d > tele.radius + 18) return false;
  if (tele.shape === 'circle') return true;
  const angleToPoint = Math.atan2(y - tele.y, x - tele.x);
  let diff = angleToPoint - tele.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= tele.coneArc * 0.5;
}

export function tryPerfectDodge(world: WorldState, events: GameEvent[]): boolean {
  const p = world.player;
  const windowSec = world.derived.perfectDodgeWindow;

  for (const enemy of world.enemies) {
    if (enemy.faction !== 'enemy' || !enemy.telegraph || enemy.telegraph.kind !== 'red' || enemy.telegraph.resolved) {
      continue;
    }
    const timeLeft = enemy.telegraph.duration - enemy.telegraph.elapsed;
    if (timeLeft <= windowSec && timeLeft >= -0.05 && isPointInTelegraph(p.x, p.y, enemy.telegraph)) {
      world.timeScale = 0.25;
      world.slowMoTimer = 0.35;
      world.cinematicFlashTimer = 0.34;
      world.cinematicCalloutKey = 'canvas.perfectDodge';
      p.mp = Math.min(world.derived.maxMp, p.mp + 25);
      p.dashCharges = Math.min(world.derived.maxDashCharges, p.dashCharges + 1);
      p.counterBuffTimer = 3.5;
      p.statsTracked.perfectDodges += 1;
      world.rage = Math.min(100, world.rage + 18);
      events.push({ type: 'perfect_dodge', x: p.x, y: p.y });
      return true;
    }
  }
  return false;
}

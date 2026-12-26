import { describe, expect, it } from 'vitest';
import { createInitialPlayer } from '../persistence/save';
import type { EnemyEntity, GameEvent, WorldState } from '../types';
import { applyPlayerHitToEnemy } from './combat';
import { executePlayerDash, executePlayerSkill } from './skills';
import { computeDerivedStats } from './stats';

function makeTestWorld(sect: 'cai_bang' | 'thieu_lam' | 'vo_dang' = 'cai_bang'): WorldState {
  const player = createInitialPlayer('TestHero', sect);
  player.x = 500;
  player.y = 500;
  const derived = computeDerivedStats(player);
  player.hp = derived.maxHp;
  player.mp = derived.maxMp;
  return {
    player,
    playerMotion: {
      vx: 0,
      vy: 0,
      speedRatio: 0,
      walkCycle: 0,
      attackAnimTimer: 0,
      attackAnimDuration: 0.28,
      attackAnimSlot: 'basic',
      attackAnimAngle: 0,
      dustTimer: 0,
      trail: [],
      levelUpPillarTimer: 0,
    },
    derived,
    mapId: 'thanh_thanh',
    currentZoneId: null,
    comboCount: 0,
    comboTimer: 0,
    rage: 0,
    rageActiveTimer: 0,
    targetEnemyUid: null,
    chests: [],
    onlineGiftTimer: 45,
    onlineGiftCount: 0,
    dailyCheckinClaimed: false,
    time: 0,
    timeScale: 1,
    slowMoTimer: 0,
    hitStopTimer: 0,
    cinematicFlashTimer: 0,
    cinematicCalloutKey: null,
    cameraX: 500,
    cameraY: 500,
    shakeTimer: 0,
    shakeIntensity: 0,
    bossMeter: 0,
    bossActive: false,
    bountyTimer: 90,
    encounterSpawnTimer: 60,
    mobSpawnTimer: 0,
    enemies: [],
    projectiles: [],
    hazards: [],
    loot: [],
    encounterNode: null,
    activeEncounterId: null,
    autoPath: null,
    tongKim: {
      active: false,
      timeRemaining: 180,
      merit: 0,
      songScore: 0,
      jinScore: 0,
      kills: 0,
      waveTimer: 0,
      flagOwner: 'neutral',
      flagProgress: 0,
      flagTickTimer: 0,
      finished: false,
    },
    loiDai: { active: false, tier: 1, finished: false, victory: false },
    dungeon: {
      active: false,
      dungeonId: 'bach_ho',
      difficulty: 'normal',
      floor: 1,
      maxFloors: 3,
      timeRemaining: 210,
      timeLimit: 210,
      mechanicTimer: 5,
      finished: false,
      victory: false,
    },
    market: {
      listings: [],
      playerListings: [],
      refreshCooldown: 0,
      exchangeRateSilverPer10Knb: 100,
      exchangeTrend: 'flat',
    },
    paused: false,
  };
}

function makeDummyBoss(x = 560, y = 500): EnemyEntity {
  return {
    uid: 'boss_1',
    templateId: 'boss_hac_phong',
    nameKey: 'enemy.boss_hac_phong',
    spriteKey: 'boss_hac_phong',
    faction: 'enemy',
    tier: 'boss',
    element: 'moc',
    phase: 1,
    level: 10,
    x,
    y,
    vx: 0,
    vy: 0,
    facing: Math.PI,
    radius: 34,
    hp: 3000,
    maxHp: 3000,
    atk: 45,
    def: 20,
    speed: 120,
    attackRange: 90,
    posture: 60,
    maxPosture: 100,
    staggerTimer: 0,
    attackCooldown: 1,
    specialCooldown: 1,
    mark: null,
    reactionCooldown: 0,
    statuses: [],
    telegraph: null,
    hitFlash: 0,
    expReward: 200,
    silverReward: 200,
    chanKhiReward: 50,
  };
}

describe('Combat, Ngũ Hành Hóa Kình, Phá Chiêu, Perfect Dodge & Bí Kíp modifiers', () => {
  it('triggers Độc Hỏa Phần Thiên (moc + hoa) AoE explosion across nearby enemies', () => {
    const world = makeTestWorld('cai_bang');
    const b1 = makeDummyBoss(560, 500);
    const b2 = makeDummyBoss(620, 500);
    b2.uid = 'boss_2';
    world.enemies.push(b1, b2);
    const events: GameEvent[] = [];

    // Apply moc mark first
    applyPlayerHitToEnemy(
      world,
      b1,
      { element: 'moc', damage: 20, postureDamage: 5, interrupt: false, rng: () => 0.5 },
      events
    );
    expect(b1.mark?.element).toBe('moc');

    // Follow up with hoa hit -> triggers doc_hoa
    const b2HpBefore = b2.hp;
    const res = applyPlayerHitToEnemy(
      world,
      b1,
      { element: 'hoa', damage: 30, postureDamage: 5, interrupt: false, rng: () => 0.5 },
      events
    );
    expect(res.triggeredReaction).toBe('doc_hoa');
    expect(b1.mark).toBeNull();
    expect(b2.hp).toBeLessThan(b2HpBefore);
    expect(events.some((e) => e.type === 'reaction' && e.reactionId === 'doc_hoa')).toBe(true);
  });

  it('executes Phá Chiêu on gold telegraph and triggers Phá Thế stagger (+45% damage)', () => {
    const world = makeTestWorld('thieu_lam');
    const boss = makeDummyBoss(560, 500);
    boss.posture = 65;
    boss.telegraph = {
      kind: 'gold',
      shape: 'circle',
      x: boss.x,
      y: boss.y,
      radius: 120,
      angle: 0,
      coneArc: Math.PI * 2,
      duration: 1.3,
      elapsed: 0.6,
      damageMult: 2,
      resolved: false,
    };
    world.enemies.push(boss);
    const events: GameEvent[] = [];

    const ok = executePlayerSkill(world, 's2', 0, events);
    expect(ok).toBe(true);
    expect(boss.telegraph).toBeNull();
    expect(boss.staggerTimer).toBeGreaterThan(2.5);
    expect(world.player.statsTracked.breaks).toBe(1);
    expect(events.some((e) => e.type === 'break' && e.staggered)).toBe(true);
  });

  it('triggers Hoàn Mỹ Thiểm Tị (Perfect Dodge) inside red telegraph window', () => {
    const world = makeTestWorld('cai_bang');
    const boss = makeDummyBoss(540, 500);
    boss.telegraph = {
      kind: 'red',
      shape: 'circle',
      x: 500,
      y: 500,
      radius: 120,
      angle: 0,
      coneArc: Math.PI * 2,
      duration: 1.0,
      elapsed: 0.85, // 0.15s left <= 0.28s window
      damageMult: 2.2,
      resolved: false,
    };
    world.enemies.push(boss);
    world.player.mp = 40;
    const events: GameEvent[] = [];

    const dashed = executePlayerDash(world, -1, 0, events);
    expect(dashed).toBe(true);
    expect(world.timeScale).toBe(0.25);
    expect(world.slowMoTimer).toBeGreaterThan(0.3);
    expect(world.player.mp).toBe(65);
    expect(world.player.dashCharges).toBe(2); // spent 1, refunded 1
    expect(world.player.counterBuffTimer).toBeGreaterThan(3);
    expect(events.some((e) => e.type === 'perfect_dodge')).toBe(true);
  });

  it('self-triggers Ngũ Hành Hóa Kình when a manual adds a secondary element to a skill', () => {
    const world = makeTestWorld('cai_bang');
    world.player.equippedManuals[0] = 'cuu_duong';
    world.player.equippedManuals[1] = 'hap_tinh'; // s2 gets moc + hoa!
    const boss = makeDummyBoss(550, 500);
    boss.mark = { element: 'hoa', remaining: 5 };
    world.enemies.push(boss);
    const events: GameEvent[] = [];

    // Thái Cực Tâm Kinh adds Earth afterimage on dash
    world.player.equippedManuals[0] = 'thai_cuc';
    executePlayerDash(world, 1, 0, events);
    expect(world.hazards.some((h) => h.kind === 'taichi')).toBe(true);
    expect(events.some((e) => e.type === 'reaction' && e.reactionId === 'dung_nham')).toBe(true);
  });
});

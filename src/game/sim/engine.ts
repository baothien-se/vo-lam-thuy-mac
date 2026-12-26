import { DUNGEON_DIFF_MULT, DUNGEONS, getDungeonDropOdds } from '../../data/dungeons';
import { MANUALS } from '../../data/manuals';
import { ENEMY_TEMPLATES, LOI_DAI_TIERS, MAPS } from '../../data/maps';
import { MOUNTS } from '../../data/mounts';
import { ENCOUNTERS, MERIDIANS, SHOP_ITEMS } from '../../data/progression';
import { SECTS } from '../../data/sects';
import { BOSS_BANTERS, POST_BOSS_CUTSCENE, SIDE_QUESTS, STORY_CUTSCENES } from '../../data/story';
import type {
  DungeonDifficulty,
  DungeonId,
  DungeonRank,
  Element,
  EnemyEntity,
  EnemyTemplate,
  EquipSlot,
  GameEvent,
  GemKind,
  HudSnapshot,
  InputState,
  ListingTier,
  LoreShardId,
  ManualId,
  MapId,
  MeridianId,
  MountId,
  PlayerState,
  Rarity,
  SectId,
  SideQuestId,
  SkillSlot,
  WorldState,
} from '../types';
import { resolveObstacleCollision, runPlayerAutoCombat, updateEnemyAI } from './ai';
import { applyEnemyHitToPlayer, applyPlayerHitToEnemy, dist, nextUid } from './combat';
import { getElementCombatModifier } from './elements';
import {
  attemptEnhance,
  generateEquipment,
  generateGem,
  getEnhanceCost,
  reforgeItemElement,
  reforgeItemStats,
  salvageItems,
  type EnhanceResult,
} from './loot';
import {
  createInitialMarket,
  estimatePlayerSalePrice,
  generateMarketListings,
  rollNextExchangeRate,
} from './market';
import {
  advanceQuestProgress,
  claimActiveQuestReward,
  getActiveQuest,
  grantPlayerExp,
  resolveEncounter,
  unlockManual,
  unlockMount,
} from './quests';
import { executePlayerDash, executePlayerSkill } from './skills';
import { computeDerivedStats, getAlignmentBranch, getRealmForLevel, hasManualEquipped } from './stats';

export class WorldSimulation {
  state: WorldState;

  constructor(player: PlayerState) {
    const derived = computeDerivedStats(player);
    const map = MAPS[player.currentMap] ?? MAPS.ba_lang;
    this.state = {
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
      mapId: map.id,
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
      cameraX: player.x,
      cameraY: player.y,
      shakeTimer: 0,
      shakeIntensity: 0,
      bossMeter: 0,
      bossActive: false,
      bountyTimer: 85,
      encounterSpawnTimer: 38,
      mobSpawnTimer: 0.5,
      enemies: [],
      projectiles: [],
      hazards: [],
      loot: [],
      encounterNode: null,
      activeEncounterId: null,
      autoPath: null,
      tongKim: this.makeEmptyTongKim(),
      loiDai: { active: false, tier: 1, finished: false, victory: false },
      dungeon: this.makeEmptyDungeon(),
      market: createInitialMarket(player.level),
      paused: false,
    };

    if (!map.safeZone) {
      this.populateInitialField();
    }
  }

  private makeEmptyTongKim() {
    return {
      active: false,
      timeRemaining: 180,
      merit: 0,
      songScore: 0,
      jinScore: 0,
      kills: 0,
      waveTimer: 0,
      flagOwner: 'neutral' as const,
      flagProgress: 0,
      flagTickTimer: 0,
      finished: false,
    };
  }

  private makeEmptyDungeon() {
    return {
      active: false,
      dungeonId: 'bach_ho' as DungeonId,
      difficulty: 'normal' as DungeonDifficulty,
      floor: 1,
      maxFloors: 3,
      timeRemaining: 210,
      timeLimit: 210,
      mechanicTimer: 5,
      finished: false,
      victory: false,
    };
  }

  private createEnemyFromTemplate(
    tpl: EnemyTemplate,
    x: number,
    y: number,
    faction: 'enemy' | 'ally' = 'enemy',
    levelOverride?: number,
    hpMult = 1,
    atkMult = 1
  ): EnemyEntity {
    const scale = levelOverride ? Math.max(0.75, levelOverride / Math.max(1, tpl.level)) : 1;
    return {
      uid: nextUid('en'),
      templateId: tpl.id,
      nameKey: tpl.nameKey,
      spriteKey: tpl.spriteKey,
      faction,
      tier: tpl.tier,
      sectStyle: tpl.sectStyle,
      element: tpl.element,
      phase2Element: tpl.phase2Element,
      phase: 1,
      level: levelOverride ?? tpl.level,
      x,
      y,
      vx: 0,
      vy: 0,
      facing: Math.PI,
      radius: tpl.radius,
      hp: Math.round(tpl.hp * scale * hpMult),
      maxHp: Math.round(tpl.hp * scale * hpMult),
      atk: Math.round(tpl.atk * scale * atkMult),
      def: Math.round(tpl.def * scale),
      speed: tpl.speed,
      attackRange: tpl.attackRange,
      posture: 0,
      maxPosture: tpl.maxPosture,
      staggerTimer: 0,
      attackCooldown: 0.7,
      specialCooldown: 2.6,
      mark: null,
      reactionCooldown: 0,
      statuses: [],
      telegraph: null,
      hitFlash: 0,
      expReward: Math.round(tpl.expReward * scale),
      silverReward: Math.round(tpl.silverReward * scale),
      chanKhiReward: Math.round(tpl.chanKhiReward * scale),
      dropManual: tpl.dropManual,
    };
  }

  private randomFieldPosition(mapId: MapId): { x: number; y: number } {
    const map = MAPS[mapId];
    for (let i = 0; i < 12; i++) {
      const x = 160 + Math.random() * (map.width - 320);
      const y = 160 + Math.random() * (map.height - 320);
      if (dist(x, y, this.state.player.x, this.state.player.y) > 260) {
        return resolveObstacleCollision(x, y, 28, map);
      }
    }
    return { x: map.width * 0.65, y: map.height * 0.5 };
  }

  private randomPositionInZone(
    mapId: MapId,
    zone: { x: number; y: number; w: number; h: number }
  ): { x: number; y: number } {
    const map = MAPS[mapId];
    for (let i = 0; i < 10; i++) {
      const x = zone.x + 110 + Math.random() * Math.max(80, zone.w - 220);
      const y = zone.y + 110 + Math.random() * Math.max(80, zone.h - 220);
      if (dist(x, y, this.state.player.x, this.state.player.y) > 220) {
        return resolveObstacleCollision(x, y, 28, map);
      }
    }
    return resolveObstacleCollision(zone.x + zone.w * 0.5, zone.y + zone.h * 0.5, 28, map);
  }

  private populateInitialField(): void {
    const map = MAPS[this.state.mapId];
    if (map.mode !== 'field' || map.mobIds.length === 0) return;

    this.state.chests = [];

    if (map.zones && map.zones.length > 0) {
      for (const z of map.zones) {
        const mobCount = z.isBossZone ? 4 : 5;
        for (let i = 0; i < mobCount; i++) {
          const id = z.mobIds[i % z.mobIds.length];
          const lv = z.minLevel + Math.floor(Math.random() * (z.maxLevel - z.minLevel + 1));
          const pos = this.randomPositionInZone(map.id, z);
          this.state.enemies.push(this.createEnemyFromTemplate(ENEMY_TEMPLATES[id], pos.x, pos.y, 'enemy', lv));
        }
        if (z.eliteId) {
          const pos = this.randomPositionInZone(map.id, z);
          this.state.enemies.push(
            this.createEnemyFromTemplate(ENEMY_TEMPLATES[z.eliteId], pos.x, pos.y, 'enemy', z.maxLevel)
          );
        }
        // Scatter an interactive exploration Treasure Chest in each zone!
        const chestPos = resolveObstacleCollision(
          z.x + z.w * (0.3 + Math.random() * 0.45),
          z.y + z.h * (0.3 + Math.random() * 0.45),
          24,
          map
        );
        this.state.chests.push({
          uid: nextUid('ch'),
          x: chestPos.x,
          y: chestPos.y,
          tier: z.isBossZone || z.eliteId ? 'gold' : 'common',
          opened: false,
          respawnTimer: 0,
        });
      }
      return;
    }

    for (let i = 0; i < 7; i++) {
      const id = map.mobIds[i % map.mobIds.length];
      const pos = this.randomFieldPosition(map.id);
      this.state.enemies.push(this.createEnemyFromTemplate(ENEMY_TEMPLATES[id], pos.x, pos.y));
    }
    if (map.eliteId) {
      const pos = this.randomFieldPosition(map.id);
      this.state.enemies.push(this.createEnemyFromTemplate(ENEMY_TEMPLATES[map.eliteId], pos.x, pos.y));
    }
  }

  navigateToWorldPoint(worldX: number, worldY: number): void {
    const map = MAPS[this.state.mapId];
    const p = this.state.player;
    const tx = Math.max(60, Math.min(map.width - 60, worldX));
    const ty = Math.max(60, Math.min(map.height - 60, worldY));
    if (p.activeMount && !map.safeZone && dist(p.x, p.y, tx, ty) > 260) {
      p.mounted = true;
    }
    this.state.autoPath = {
      active: true,
      targetMap: this.state.mapId,
      targetX: tx,
      targetY: ty,
      arriveAction: 'none',
      guideKey: 'quest.autoGoing',
    };
  }

  triggerRageOverdrive(events: GameEvent[]): boolean {
    if (this.state.rage < 100 || this.state.rageActiveTimer > 0) return false;
    const p = this.state.player;
    const elem = SECTS[p.sect].element;
    this.state.rage = 0;
    this.state.rageActiveTimer = 8.0;
    p.hp = Math.min(this.state.derived.maxHp, p.hp + Math.round(this.state.derived.maxHp * 0.18));
    p.mp = Math.min(this.state.derived.maxMp, p.mp + Math.round(this.state.derived.maxMp * 0.35));
    this.state.shakeTimer = Math.max(this.state.shakeTimer, 0.32);
    this.state.shakeIntensity = Math.max(this.state.shakeIntensity, 11);
    this.state.cinematicFlashTimer = 0.34;
    this.state.cinematicCalloutKey = 'canvas.rageBurst';
    events.push({ type: 'rage_burst', x: p.x, y: p.y, element: elem });
    events.push({ type: 'toast', key: 'toast.rageBurst', tone: 'gold' });

    // Elemental shockwave hits & marks all nearby foes!
    for (const e of this.state.enemies) {
      if (e.faction === 'enemy' && e.hp > 0 && dist(p.x, p.y, e.x, e.y) <= 240) {
        applyPlayerHitToEnemy(
          this.state,
          e,
          {
            element: elem,
            damage: this.state.derived.atk * 2.1,
            postureDamage: 45,
            interrupt: true,
            stunDuration: 1.0,
          },
          events
        );
      }
    }
    return true;
  }

  switchMap(mapId: MapId): void {
    const map = MAPS[mapId];
    const p = this.state.player;
    this.state.mapId = mapId;
    p.currentMap = mapId;
    p.x = map.spawnX;
    p.y = map.spawnY;
    this.state.cameraX = p.x;
    this.state.cameraY = p.y;
    this.state.enemies = [];
    this.state.projectiles = [];
    this.state.hazards = [];
    this.state.loot = [];
    this.state.encounterNode = null;
    this.state.activeEncounterId = null;
    this.state.autoPath = null;
    this.state.currentZoneId = null;
    this.state.targetEnemyUid = null;
    this.state.chests = [];
    this.state.playerMotion.trail = [];
    this.state.bossMeter = 0;
    this.state.bossActive = false;
    this.state.tongKim = this.makeEmptyTongKim();
    this.state.loiDai = { active: false, tier: 1, finished: false, victory: false };
    this.state.dungeon = this.makeEmptyDungeon();

    if (map.safeZone) {
      p.hp = this.state.derived.maxHp;
      p.mp = this.state.derived.maxMp;
    } else if (map.mode === 'field') {
      this.populateInitialField();
    }
  }

  claimOnlineGift(events: GameEvent[]): boolean {
    if (this.state.onlineGiftTimer > 0) return false;
    const p = this.state.player;
    this.state.onlineGiftCount += 1;
    const step = this.state.onlineGiftCount;
    const silver = 180 + step * 80;
    const knb = 12 + step * 4;
    const tinh = 2;
    p.silver += silver;
    p.knb += knb;
    p.huyenTinhTiers[0] += tinh;
    p.huyenTinh = p.huyenTinhTiers[0];
    this.state.onlineGiftTimer = 60;
    events.push({
      type: 'toast',
      key: 'toast.onlineGiftClaimed',
      params: { silver, knb, tinh },
      tone: 'gold',
    });
    return true;
  }

  claimDailyCheckin(events: GameEvent[]): boolean {
    if (this.state.dailyCheckinClaimed) return false;
    const p = this.state.player;
    this.state.dailyCheckinClaimed = true;
    p.silver += 500;
    p.knb += 35;
    p.thongBao += 20;
    p.dungeonKeys += 1;
    p.maThao += 3;
    events.push({ type: 'toast', key: 'toast.dailyClaimed', tone: 'gold' });
    return true;
  }

  // ==================== DUNGEONS (3 Classic Multi-Stage Gauntlets) ====================

  startDungeon(dungeonId: DungeonId, difficulty: DungeonDifficulty, events: GameEvent[]): boolean {
    const p = this.state.player;
    if (p.dungeonKeys <= 0) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    p.dungeonKeys -= 1;
    const def = DUNGEONS[dungeonId];
    this.switchMap('dungeon');
    p.hp = this.state.derived.maxHp;
    p.mp = this.state.derived.maxMp;
    p.mounted = false;

    this.state.dungeon = {
      active: true,
      dungeonId,
      difficulty,
      floor: 1,
      maxFloors: def.floors,
      timeRemaining: def.timeLimitSec,
      timeLimit: def.timeLimitSec,
      mechanicTimer: 5.5,
      finished: false,
      victory: false,
    };
    this.spawnDungeonFloor();
    return true;
  }

  private spawnDungeonFloor(): void {
    const dg = this.state.dungeon;
    const def = DUNGEONS[dg.dungeonId];
    const mult = DUNGEON_DIFF_MULT[dg.difficulty];
    const floorScale = 1 + (dg.floor - 1) * 0.25;
    const shiftElems: Element[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
    this.state.enemies = [];

    if (dg.floor < dg.maxFloors) {
      // Wave of guards + 1 Elite Warden (Survival Rush spawns extra foes!)
      const count = (def.mechanic === 'survival_rush' ? 6 : 4) + dg.floor;
      for (let i = 0; i < count; i++) {
        const tplId = def.mobTemplateIds[i % def.mobTemplateIds.length];
        const x = 620 + (i % 3) * 180 + (Math.random() - 0.5) * 40;
        const y = 240 + Math.floor(i / 3) * 210 + (Math.random() - 0.5) * 40;
        const mob = this.createEnemyFromTemplate(
          ENEMY_TEMPLATES[tplId],
          x,
          y,
          'enemy',
          undefined,
          mult.hp * floorScale,
          mult.atk * floorScale
        );
        if (def.mechanic === 'armor_break') mob.def = Math.round(mob.def * 1.25);
        if (def.mechanic === 'elemental_shift') mob.element = shiftElems[(dg.floor + i) % 5];
        this.state.enemies.push(mob);
      }
      const elite = this.createEnemyFromTemplate(
        ENEMY_TEMPLATES[def.eliteTemplateId],
        1040,
        480,
        'enemy',
        undefined,
        mult.hp * floorScale,
        mult.atk * floorScale
      );
      if (def.mechanic === 'elemental_shift') elite.element = shiftElems[(dg.floor + 2) % 5];
      this.state.enemies.push(elite);

      // Bạch Hổ Đường Floor 2 unique mechanic: Golden Treasure Warden!
      if (def.mechanic === 'treasure_warden' && dg.floor === 2) {
        const warden = this.createEnemyFromTemplate(
          ENEMY_TEMPLATES.bo_khoai,
          960,
          300,
          'enemy',
          Math.max(10, this.state.player.level),
          mult.hp * 0.9,
          mult.atk * 0.9
        );
        warden.silverReward = Math.round(warden.silverReward * 3.5);
        this.state.enemies.push(warden);
      }
    } else {
      // Final Floor: Boss + signature escorts
      const boss = this.createEnemyFromTemplate(
        ENEMY_TEMPLATES[def.bossTemplateId],
        980,
        480,
        'enemy',
        undefined,
        mult.hp * 1.15,
        mult.atk * 1.1
      );
      if (def.mechanic === 'elemental_shift') boss.element = shiftElems[(dg.floor + 3) % 5];
      this.state.enemies.push(boss);

      if (def.mechanic === 'dual_swordmasters') {
        this.state.enemies.push(
          this.createEnemyFromTemplate(ENEMY_TEMPLATES[def.eliteTemplateId], 860, 290, 'enemy', undefined, mult.hp * 0.95, mult.atk),
          this.createEnemyFromTemplate(ENEMY_TEMPLATES[def.eliteTemplateId], 860, 670, 'enemy', undefined, mult.hp * 0.95, mult.atk)
        );
      } else {
        this.state.enemies.push(
          this.createEnemyFromTemplate(ENEMY_TEMPLATES[def.mobTemplateIds[0]], 860, 300, 'enemy', undefined, mult.hp, mult.atk),
          this.createEnemyFromTemplate(ENEMY_TEMPLATES[def.mobTemplateIds[def.mobTemplateIds.length - 1]], 860, 660, 'enemy', undefined, mult.hp, mult.atk)
        );
      }
    }
  }

  private rollDungeonRarity(dungeonId: DungeonId, difficulty: DungeonDifficulty): { rarity: Rarity; pityTriggered: boolean } {
    const p = this.state.player;
    const odds = getDungeonDropOdds(dungeonId, difficulty);
    const r = Math.random() * 100;
    let rarity: Rarity;
    if (r < odds.legendary) rarity = 'legendary';
    else if (r < odds.legendary + odds.epic) rarity = 'epic';
    else if (r < odds.legendary + odds.epic + odds.rare) rarity = 'rare';
    else rarity = 'fine';

    let pityTriggered = false;
    if (rarity === 'legendary') {
      p.dungeonPity = 0;
    } else {
      p.dungeonPity = Math.min(5, (p.dungeonPity ?? 0) + 1);
      if (p.dungeonPity >= 5) {
        rarity = 'legendary';
        p.dungeonPity = 0;
        pityTriggered = true;
      }
    }
    return { rarity, pityTriggered };
  }

  private finishDungeon(victory: boolean, events: GameEvent[]): void {
    const dg = this.state.dungeon;
    if (dg.finished) return;
    dg.active = false;
    dg.finished = true;
    dg.victory = victory;
    const p = this.state.player;

    if (victory) {
      const def = DUNGEONS[dg.dungeonId];
      const mult = DUNGEON_DIFF_MULT[dg.difficulty];
      p.dungeonClears[dg.dungeonId] = (p.dungeonClears[dg.dungeonId] ?? 0) + 1;

      const timeRatio = dg.timeRemaining / Math.max(1, dg.timeLimit);
      const rank: DungeonRank = timeRatio >= 0.48 ? 'S' : timeRatio >= 0.22 ? 'A' : 'B';
      const rankMult = rank === 'S' ? 1.35 : rank === 'A' ? 1.15 : 1.0;

      const silverBase = def.dropBias === 'tinh_silver' ? 560 : 420;
      const silver = Math.round((silverBase + def.minLevel * 24) * mult.reward * rankMult);
      const knbBase = def.dropBias === 'knb_gem' ? 28 : 18;
      const knb = Math.round(knbBase * mult.reward * rankMult);
      const thongBaoBase = def.dropBias === 'mythic_all' ? 32 : 16;
      const thongBao = Math.round(thongBaoBase * mult.reward * (rank === 'S' ? 1.5 : 1.0));
      const tinhTier = Math.min(5, mult.tinhTier + (def.dropBias === 'mythic_all' && dg.difficulty === 'hell' ? 1 : 0));
      const tinhCount = (dg.difficulty === 'hell' ? 3 : 2) + (def.dropBias === 'tinh_silver' || def.dropBias === 'armor_tinh' ? 1 : 0);
      const chanKhi = Math.round((150 + def.minLevel * 8) * mult.reward * rankMult);
      const maThao = (dg.difficulty === 'hell' ? 8 : dg.difficulty === 'hard' ? 5 : 3) + (def.dropBias === 'gem_mathao' ? 3 : 0);
      const tayLuyenDa = (dg.difficulty === 'hell' ? 4 : dg.difficulty === 'hard' ? 2 : 1) + (def.dropBias === 'tayluyen_manual' ? 2 : 0);
      const exp = Math.round((520 + def.minLevel * 32) * mult.reward * rankMult);

      const gemTier = (dg.difficulty === 'hell' || def.dropBias === 'knb_gem' ? 2 : 1) as 1 | 2;
      const gem = generateGem(gemTier);
      const { rarity, pityTriggered } = this.rollDungeonRarity(dg.dungeonId, dg.difficulty);

      const preferredSlot: EquipSlot | undefined =
        def.dropBias === 'weapon' || def.dropBias === 'legendary_weapon'
          ? 'vu_khi'
          : def.dropBias === 'armor_tinh'
            ? Math.random() < 0.5 ? 'y_phuc' : 'mu'
            : undefined;
      const item = generateEquipment(Math.max(p.level, def.minLevel) + 1, rarity, preferredSlot);

      // S-Rank Bonus Chest Equipment!
      let bonusItem: typeof item | undefined;
      if (rank === 'S') {
        const bonusRarity: Rarity = dg.difficulty === 'hell' ? 'legendary' : 'epic';
        bonusItem = generateEquipment(Math.max(p.level, def.minLevel) + 1, bonusRarity);
        if (p.inventory.length < 39) p.inventory.push(bonusItem);
      }

      p.silver += silver;
      p.knb += knb;
      p.thongBao += thongBao;
      p.huyenTinhTiers[tinhTier - 1] += tinhCount;
      p.huyenTinh = p.huyenTinhTiers[0];
      p.chanKhi += chanKhi;
      p.maThao += maThao;
      p.tayLuyenDa += tayLuyenDa;
      p.gems.push(gem);
      if (def.dropBias === 'gem_mathao') p.gems.push(generateGem(1));
      if (p.inventory.length < 40) p.inventory.push(item);
      grantPlayerExp(this.state, exp, events);

      dg.rank = rank;
      dg.pityTriggered = pityTriggered;
      dg.rewards = {
        silver,
        knb,
        thongBao,
        tinhTier,
        tinhCount,
        chanKhi,
        maThao,
        tayLuyenDa,
        exp,
        gem,
        item,
        bonusItem,
      };
      advanceQuestProgress(p, 'dungeon', 1);
      this.advanceSideQuests('dungeon', 1);
    }
    events.push({ type: 'mode_finish', mode: 'dungeon' });
  }

  // ==================== QUEST AUTO-PATHING (Tự Động Tìm Đường) ====================

  startQuestAutoPath(events: GameEvent[]): void {
    const p = this.state.player;
    const q = getActiveQuest(p);

    // Trigger chapter cutscene first if unseen
    if (q.cutsceneId && !p.seenCutscenes.includes(q.cutsceneId)) {
      p.seenCutscenes.push(q.cutsceneId);
      events.push({ type: 'cutscene_open', cutsceneId: q.cutsceneId });
    }

    // If quest ready to claim, go straight to Dã Tẩu in Ba Lăng Huyện
    if (p.questProgress >= q.targetCount) {
      if (this.state.mapId !== 'ba_lang') this.switchMap('ba_lang');
      const daTau = MAPS.ba_lang.npcs.find((n) => n.role === 'da_tau')!;
      if (p.activeMount) p.mounted = true;
      this.state.autoPath = {
        active: true,
        targetMap: 'ba_lang',
        targetX: daTau.x,
        targetY: daTau.y + 42,
        arriveAction: 'npc',
        npcRole: 'da_tau',
        guideKey: q.guideKey,
      };
      return;
    }

    if (q.type === 'dungeon') {
      events.push({ type: 'panel_open', panel: 'dungeon' });
      return;
    }

    if (q.type === 'tong_kim') {
      this.startTongKim(events);
      return;
    }

    if (q.type === 'loi_dai') {
      this.startLoiDai(Math.max(1, p.loiDaiHighestTier + 1));
      return;
    }

    if (q.targetNpc) {
      if (this.state.mapId !== 'ba_lang') this.switchMap('ba_lang');
      const npc = MAPS.ba_lang.npcs.find((n) => n.role === q.targetNpc) ?? MAPS.ba_lang.npcs[0];
      if (p.activeMount) p.mounted = true;
      this.state.autoPath = {
        active: true,
        targetMap: 'ba_lang',
        targetX: npc.x,
        targetY: npc.y + 42,
        arriveAction: 'npc',
        npcRole: npc.role,
        guideKey: q.guideKey,
      };
      return;
    }

    const targetMap = q.targetMap ?? 'thanh_thanh';
    if (this.state.mapId !== targetMap) {
      this.switchMap(targetMap);
    }
    if (p.activeMount) p.mounted = true;

    // Pick closest enemy or center of map
    const targetEnemy =
      this.state.enemies.find((e) => e.faction === 'enemy' && (q.type === 'boss' ? e.tier === 'boss' : true)) ??
      this.state.enemies.find((e) => e.faction === 'enemy');

    const map = MAPS[targetMap];
    this.state.autoPath = {
      active: true,
      targetMap,
      targetX: targetEnemy ? targetEnemy.x : map.width * 0.55,
      targetY: targetEnemy ? targetEnemy.y : map.height * 0.5,
      arriveAction: 'combat',
      guideKey: q.guideKey,
    };
  }

  // ==================== MOUNTS (Thú Cưỡi) ====================

  toggleMount(): boolean {
    const p = this.state.player;
    if (!p.activeMount) return false;
    p.mounted = !p.mounted;
    return p.mounted;
  }

  unlockOrSelectMount(mountId: MountId, events: GameEvent[]): boolean {
    const p = this.state.player;
    if (p.unlockedMounts.includes(mountId)) {
      p.activeMount = mountId;
      p.mounted = true;
      this.state.derived = computeDerivedStats(p);
      return true;
    }
    const def = MOUNTS[mountId];
    if (def.unlockPriceSilver && p.silver < def.unlockPriceSilver) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    if (def.unlockPriceKnb && p.knb < def.unlockPriceKnb) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    if (def.unlockPriceSilver) p.silver -= def.unlockPriceSilver;
    if (def.unlockPriceKnb) p.knb -= def.unlockPriceKnb;
    unlockMount(p, mountId, events);
    p.activeMount = mountId;
    p.mounted = true;
    this.state.derived = computeDerivedStats(p);
    advanceQuestProgress(p, 'mount', 1);
    return true;
  }

  trainMount(mountId: MountId, events: GameEvent[]): boolean {
    const p = this.state.player;
    if (!p.unlockedMounts.includes(mountId)) return false;
    const rank = p.mountRanks[mountId] ?? 1;
    if (rank >= 10) return false;
    const cost = rank * 3;
    if (p.maThao < cost) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    p.maThao -= cost;
    p.mountRanks[mountId] = rank + 1;
    this.state.derived = computeDerivedStats(p);
    events.push({ type: 'toast', key: 'toast.mountUpgraded', params: { rank: rank + 1 }, tone: 'gold' });
    return true;
  }

  // ==================== DEEP WEAPON FORGE (Huyền Tinh, Gems, Reforge) ====================

  fuseHuyenTinh(tier: 1 | 2 | 3 | 4, events: GameEvent[]): boolean {
    const p = this.state.player;
    const idx = tier - 1;
    if (p.huyenTinhTiers[idx] < 3) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    p.huyenTinhTiers[idx] -= 3;
    p.huyenTinhTiers[idx + 1] += 1;
    p.huyenTinh = p.huyenTinhTiers[0];
    events.push({ type: 'toast', key: 'toast.fuseSuccess', params: { tier: tier + 1 }, tone: 'gold' });
    return true;
  }

  socketGem(itemId: string, socketIdx: 0 | 1 | 2, gemIndex: number, events: GameEvent[]): boolean {
    const p = this.state.player;
    const item =
      Object.values(p.equipment).find((i) => i?.id === itemId) ??
      p.inventory.find((i) => i.id === itemId);
    const gem = p.gems[gemIndex];
    if (!item || !gem) return false;
    const prev = item.sockets[socketIdx];
    item.sockets[socketIdx] = gem;
    p.gems.splice(gemIndex, 1);
    if (prev) p.gems.push(prev);
    this.state.derived = computeDerivedStats(p);
    advanceQuestProgress(p, 'gem', 1);
    events.push({ type: 'toast', key: 'toast.gemSocketed', tone: 'success' });
    return true;
  }

  unsocketGem(itemId: string, socketIdx: 0 | 1 | 2): boolean {
    const p = this.state.player;
    const item =
      Object.values(p.equipment).find((i) => i?.id === itemId) ??
      p.inventory.find((i) => i.id === itemId);
    if (!item || !item.sockets[socketIdx]) return false;
    p.gems.push(item.sockets[socketIdx]!);
    item.sockets[socketIdx] = null;
    this.state.derived = computeDerivedStats(p);
    return true;
  }

  fuseGems(kind: GemKind, tier: 1 | 2 | 3 | 4, events: GameEvent[]): boolean {
    const p = this.state.player;
    const matchingIndices: number[] = [];
    p.gems.forEach((g, idx) => {
      if (g.kind === kind && g.tier === tier) matchingIndices.push(idx);
    });
    if (matchingIndices.length < 3) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    // Remove 3 from highest index down
    for (let i = 2; i >= 0; i--) p.gems.splice(matchingIndices[i], 1);
    p.gems.push({ kind, tier: (tier + 1) as 2 | 3 | 4 | 5 });
    events.push({ type: 'toast', key: 'toast.gemSocketed', tone: 'gold' });
    return true;
  }

  reforgeEquipment(itemId: string, mode: 'element' | 'stats', events: GameEvent[]): boolean {
    const p = this.state.player;
    const item =
      Object.values(p.equipment).find((i) => i?.id === itemId) ??
      p.inventory.find((i) => i.id === itemId);
    if (!item) return false;
    const silverCost = mode === 'stats' ? 150 : 0;
    if (p.tayLuyenDa < 1 || p.silver < silverCost) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    p.tayLuyenDa -= 1;
    p.silver -= silverCost;
    if (mode === 'element') reforgeItemElement(item);
    else reforgeItemStats(item);
    this.state.derived = computeDerivedStats(p);
    events.push({ type: 'toast', key: 'toast.reforged', tone: 'gold' });
    return true;
  }

  // ==================== STORY v3.0 (Branching Choices, Shards, Side Quests, Endings) ====================

  unlockLoreShard(shardId: LoreShardId, events: GameEvent[]): boolean {
    const p = this.state.player;
    if (p.loreShards.includes(shardId)) return false;
    p.loreShards.push(shardId);
    const keyMap: Record<LoreShardId, string> = {
      shard_ba_lang: 'story.shard.ba_lang.title',
      shard_thanh_thanh: 'story.shard.thanh_thanh.title',
      shard_kiem_cac: 'story.shard.kiem_cac.title',
      shard_truong_bach: 'story.shard.truong_bach.title',
      shard_hoa_son: 'story.shard.hoa_son.title',
    };
    events.push({
      type: 'toast',
      key: 'toast.shardFound',
      params: { name: keyMap[shardId] },
      tone: 'gold',
    });
    return true;
  }

  canChooseEndingTieuDao(): boolean {
    const p = this.state.player;
    return (
      p.storyFlags.includes('spared_loi_chan_thien') &&
      (p.storyFlags.includes('trusted_luc_thanh_y') || p.lucThanhYBond >= 50) &&
      p.loreShards.length >= 4
    );
  }

  resolveStoryChoice(cutsceneId: string, choiceId: string, events: GameEvent[]): boolean {
    const scene = STORY_CUTSCENES[cutsceneId];
    if (!scene) return false;
    let choice = null;
    for (const line of scene.lines) {
      const found = line.choices?.find((c) => c.id === choiceId);
      if (found) {
        choice = found;
        break;
      }
    }
    if (!choice) return false;

    const p = this.state.player;
    if (choice.triggerEnding === 'tieu_dao' && !this.canChooseEndingTieuDao()) {
      events.push({ type: 'toast', key: 'story.lockedChoice', tone: 'danger' });
      return false;
    }

    if (choice.flag && !p.storyFlags.includes(choice.flag)) {
      p.storyFlags.push(choice.flag);
    }
    if (choice.alignmentDelta) {
      p.alignment = Math.max(-100, Math.min(100, p.alignment + choice.alignmentDelta));
    }
    if (choice.bondDelta) {
      p.lucThanhYBond = Math.max(0, Math.min(100, p.lucThanhYBond + choice.bondDelta));
    }
    if (choice.rewardSilver) p.silver += choice.rewardSilver;
    if (choice.rewardKnb) p.knb += choice.rewardKnb;
    if (choice.rewardThongBao) p.thongBao += choice.rewardThongBao;
    if (choice.grantShard) this.unlockLoreShard(choice.grantShard, events);

    if (choice.triggerEnding) {
      p.activeEnding = choice.triggerEnding;
      if (!p.unlockedEndings.includes(choice.triggerEnding)) {
        p.unlockedEndings.push(choice.triggerEnding);
      }
      events.push({
        type: 'toast',
        key: 'toast.endingUnlocked',
        params: { name: `story.ending.${choice.triggerEnding}.title` },
        tone: 'gold',
      });
    }

    this.state.derived = computeDerivedStats(p);
    return true;
  }

  acceptSideQuest(id: SideQuestId): boolean {
    const sq = this.state.player.sideQuests[id];
    if (!sq || sq.accepted || sq.completed) return false;
    sq.accepted = true;
    return true;
  }

  private advanceSideQuests(type: 'kill' | 'enhance' | 'dungeon' | 'boss', amount = 1, mapId?: MapId): void {
    const p = this.state.player;
    for (const id of Object.keys(SIDE_QUESTS) as SideQuestId[]) {
      const def = SIDE_QUESTS[id];
      const st = p.sideQuests[id];
      if (!st || !st.accepted || st.completed) continue;
      if (def.type !== type) continue;
      if (def.targetMap && mapId && def.targetMap !== mapId && type !== 'dungeon') continue;
      st.progress = Math.min(def.targetCount, st.progress + amount);
    }
  }

  claimSideQuest(id: SideQuestId, events: GameEvent[]): boolean {
    const p = this.state.player;
    const def = SIDE_QUESTS[id];
    const st = p.sideQuests[id];
    if (!def || !st || !st.accepted || st.completed || st.progress < def.targetCount) return false;
    st.completed = true;
    p.silver += def.rewardSilver;
    p.knb += def.rewardKnb;
    p.thongBao += def.rewardThongBao;
    p.lucThanhYBond = Math.min(100, p.lucThanhYBond + def.rewardBond);
    if (def.rewardMaThao) p.maThao += def.rewardMaThao;
    if (def.rewardTayLuyen) p.tayLuyenDa += def.rewardTayLuyen;
    if (def.rewardShard) this.unlockLoreShard(def.rewardShard, events);
    events.push({ type: 'toast', key: 'toast.sqClaimed', tone: 'gold' });
    return true;
  }

  // ==================== MARKETPLACE (Chợ Giao Dịch, Đấu Giá & Tiền Trang) ====================

  refreshMarket(paid: boolean, events: GameEvent[]): boolean {
    const p = this.state.player;
    if (paid) {
      if (p.silver < 80) {
        events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
        return false;
      }
      p.silver -= 80;
    }
    const nextRate = rollNextExchangeRate(this.state.market.exchangeRateSilverPer10Knb);
    this.state.market.exchangeRateSilverPer10Knb = nextRate.rate;
    this.state.market.exchangeTrend = nextRate.trend;
    this.state.market.listings = generateMarketListings(p.level);
    return true;
  }

  buyMarketListing(listingId: string, events: GameEvent[]): boolean {
    const p = this.state.player;
    const listing = this.state.market.listings.find((l) => l.id === listingId && !l.sold);
    if (!listing) return false;
    if (listing.currency === 'silver' && p.silver < listing.price) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    if (listing.currency === 'knb' && p.knb < listing.price) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    if (listing.currency === 'thong_bao' && p.thongBao < listing.price) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }

    if (listing.currency === 'silver') p.silver -= listing.price;
    else if (listing.currency === 'knb') p.knb -= listing.price;
    else p.thongBao -= listing.price;
    listing.sold = true;

    if (listing.kind === 'item' && listing.item && p.inventory.length < 40) {
      p.inventory.push(listing.item);
    } else if (listing.kind === 'gem' && listing.gem) {
      p.gems.push(listing.gem);
    } else if (listing.kind === 'tinh' && listing.tinhTier) {
      p.huyenTinhTiers[listing.tinhTier - 1] += listing.amount ?? 1;
      p.huyenTinh = p.huyenTinhTiers[0];
    } else if (listing.kind === 'ma_thao') {
      p.maThao += listing.amount ?? 1;
    } else if (listing.kind === 'tay_luyen') {
      p.tayLuyenDa += listing.amount ?? 1;
    } else if (listing.kind === 'dungeon_key') {
      p.dungeonKeys += listing.amount ?? 1;
    }

    advanceQuestProgress(p, 'market', 1);
    events.push({ type: 'toast', key: 'toast.marketBought', tone: 'gold' });
    return true;
  }

  listItemOnMarket(itemId: string, tier: ListingTier = 'standard', events: GameEvent[] = []): boolean {
    const p = this.state.player;
    const idx = p.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return false;
    const item = p.inventory.splice(idx, 1)[0];
    const est = estimatePlayerSalePrice(item, tier);
    this.state.market.playerListings.push({
      id: nextUid('pl'),
      item,
      askPrice: est.price,
      currency: est.currency,
      tier,
      remainingSec: est.durationSec,
      sold: false,
    });
    advanceQuestProgress(p, 'market', 1);
    events.push({ type: 'toast', key: 'toast.marketListed', tone: 'success' });
    return true;
  }

  cancelMarketListing(listingId: string, events: GameEvent[]): boolean {
    const p = this.state.player;
    const idx = this.state.market.playerListings.findIndex((l) => l.id === listingId && !l.sold);
    if (idx === -1) return false;
    const [removed] = this.state.market.playerListings.splice(idx, 1);
    if (p.inventory.length < 40) p.inventory.push(removed.item);
    events.push({ type: 'toast', key: 'toast.listingCanceled', tone: 'info' });
    return true;
  }

  claimMarketSale(listingId: string, events: GameEvent[]): boolean {
    const p = this.state.player;
    const idx = this.state.market.playerListings.findIndex((l) => l.id === listingId && l.sold);
    if (idx === -1) return false;
    const l = this.state.market.playerListings.splice(idx, 1)[0];
    if (l.currency === 'silver') p.silver += l.askPrice;
    else p.knb += l.askPrice;
    events.push({ type: 'toast', key: 'toast.marketClaimed', tone: 'gold' });
    return true;
  }

  exchangeCurrency(
    mode: 'silver_to_knb' | 'knb_to_silver',
    batches: number,
    events: GameEvent[]
  ): boolean {
    const p = this.state.player;
    const rate = this.state.market.exchangeRateSilverPer10Knb;
    const count = Math.max(1, Math.floor(batches));
    if (mode === 'silver_to_knb') {
      const silverCost = rate * count;
      if (p.silver < silverCost) {
        events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
        return false;
      }
      p.silver -= silverCost;
      p.knb += 10 * count;
    } else {
      const knbCost = 10 * count;
      if (p.knb < knbCost) {
        events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
        return false;
      }
      p.knb -= knbCost;
      p.silver += Math.round(rate * 0.96 * count);
    }
    advanceQuestProgress(p, 'market', 1);
    events.push({ type: 'toast', key: 'toast.exchanged', tone: 'gold' });
    return true;
  }

  exchangeThongBao(offer: 'keys' | 'gem2' | 'tay_luyen', events: GameEvent[]): boolean {
    const p = this.state.player;
    const cost = offer === 'keys' ? 15 : offer === 'gem2' ? 25 : 20;
    if (p.thongBao < cost) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    p.thongBao -= cost;
    if (offer === 'keys') p.dungeonKeys += 2;
    else if (offer === 'gem2') p.gems.push(generateGem(2));
    else p.tayLuyenDa += 3;
    events.push({ type: 'toast', key: 'toast.exchanged', tone: 'gold' });
    return true;
  }

  // ==================== TỐNG KIM & LÔI ĐÀI ====================

  startTongKim(events: GameEvent[] = []): void {
    this.switchMap('tong_kim');
    this.state.tongKim.active = true;
    this.state.tongKim.timeRemaining = 180;
    this.state.tongKim.waveTimer = 0.2;
    const p = this.state.player;
    p.hp = this.state.derived.maxHp;
    p.mp = this.state.derived.maxMp;
    this.spawnTongKimWave();
    this.state.enemies.push(
      this.createEnemyFromTemplate(
        ENEMY_TEMPLATES.jin_general,
        1720,
        550,
        'enemy',
        Math.max(18, p.level + 2)
      )
    );

    // STORY CONSEQUENCE: If player spared Lôi Chấn Thiên in Chapter III, he fights beside you!
    if (p.storyFlags.includes('spared_loi_chan_thien')) {
      const loiAlly = this.createEnemyFromTemplate(
        ENEMY_TEMPLATES.boss_thiet_chuong,
        p.x + 85,
        p.y - 45,
        'ally',
        Math.max(20, p.level + 2),
        0.55,
        1.15
      );
      loiAlly.tier = 'tong_kim_captain';
      this.state.enemies.push(loiAlly);
      events.push({
        type: 'banter',
        speakerKey: 'enemy.boss_thiet_chuong',
        portrait: 'assets/enemies/boss_thiet_chuong.webp',
        textKey: 'banter.loi_ally.enter',
        tone: 'ally',
      });
    }
  }

  private spawnTongKimWave(): void {
    const lv = Math.max(12, this.state.player.level);
    const allies = this.state.enemies.filter((e) => e.faction === 'ally').length;
    const foes = this.state.enemies.filter((e) => e.faction === 'enemy' && e.tier !== 'tong_kim_general').length;

    if (allies < 5) {
      for (let i = 0; i < 3; i++) {
        this.state.enemies.push(
          this.createEnemyFromTemplate(ENEMY_TEMPLATES.song_soldier, 240, 360 + i * 180, 'ally', lv)
        );
      }
      if (allies < 2) {
        this.state.enemies.push(
          this.createEnemyFromTemplate(ENEMY_TEMPLATES.song_captain, 290, 550, 'ally', lv + 1)
        );
      }
    }
    if (foes < 8) {
      for (let i = 0; i < 4; i++) {
        this.state.enemies.push(
          this.createEnemyFromTemplate(ENEMY_TEMPLATES.jin_soldier, 1680, 300 + i * 160, 'enemy', lv)
        );
      }
      if (foes < 4) {
        this.state.enemies.push(
          this.createEnemyFromTemplate(ENEMY_TEMPLATES.jin_captain, 1580, 550, 'enemy', lv + 1)
        );
      }
    }
  }

  startLoiDai(tier: number): void {
    const clampedTier = Math.max(1, tier);
    this.switchMap('loi_dai');
    const p = this.state.player;
    p.hp = this.state.derived.maxHp;
    p.mp = this.state.derived.maxMp;
    p.mounted = false;
    this.state.loiDai = { active: true, tier: clampedTier, finished: false, victory: false };

    const baseDef = LOI_DAI_TIERS[Math.min(LOI_DAI_TIERS.length - 1, clampedTier - 1)];
    const extraScale = clampedTier > LOI_DAI_TIERS.length ? 1 + (clampedTier - LOI_DAI_TIERS.length) * 0.25 : 1;
    const sectDef = SECTS[baseDef.sect];

    const master: EnemyEntity = {
      uid: nextUid('master'),
      templateId: `loi_dai_${clampedTier}`,
      nameKey: baseDef.nameKey,
      spriteKey: `hero_${baseDef.sect}`,
      faction: 'enemy',
      tier: 'loi_dai_master',
      sectStyle: baseDef.sect,
      element: sectDef.element,
      phase: 1,
      level: Math.round(baseDef.level * extraScale),
      x: 840,
      y: 450,
      vx: 0,
      vy: 0,
      facing: Math.PI,
      radius: 28,
      hp: Math.round(baseDef.hp * extraScale),
      maxHp: Math.round(baseDef.hp * extraScale),
      atk: Math.round(baseDef.atk * extraScale),
      def: Math.round(baseDef.def * extraScale),
      speed: 168,
      attackRange: sectDef.preferredRange > 140 ? 180 : 96,
      posture: 0,
      maxPosture: baseDef.maxPosture,
      staggerTimer: 0,
      attackCooldown: 0.9,
      specialCooldown: 2.3,
      mark: null,
      reactionCooldown: 0,
      statuses: [],
      telegraph: null,
      hitFlash: 0,
      expReward: baseDef.rewardExp,
      silverReward: baseDef.rewardSilver,
      chanKhiReward: baseDef.rewardChanKhi,
    };
    this.state.enemies.push(master);
  }

  summonMapBoss(useToken: boolean, events: GameEvent[]): boolean {
    const map = MAPS[this.state.mapId];
    if (map.mode !== 'field' || !map.bossId || this.state.bossActive) return false;
    if (useToken) {
      if (this.state.player.bossTokens <= 0) {
        events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
        return false;
      }
      this.state.player.bossTokens -= 1;
    }
    const tpl = ENEMY_TEMPLATES[map.bossId];
    const pos = this.randomFieldPosition(map.id);
    const boss = this.createEnemyFromTemplate(tpl, pos.x, pos.y);
    this.state.enemies.push(boss);
    this.state.bossActive = true;
    this.state.bossMeter = 100;
    this.state.cinematicFlashTimer = 0.28;
    this.state.cinematicCalloutKey = 'canvas.bossAppear';
    events.push({ type: 'boss_spawn', nameKey: tpl.nameKey, x: pos.x, y: pos.y });
    events.push({ type: 'toast', key: 'toast.bossAppeared', params: { boss: tpl.nameKey }, tone: 'gold' });
    const banter = BOSS_BANTERS[tpl.id];
    if (banter) {
      events.push({
        type: 'banter',
        speakerKey: banter.speakerKey,
        portrait: banter.portrait,
        textKey: banter.spawnKey,
        tone: 'boss',
      });
    }
    return true;
  }

  summonCompanion(events: GameEvent[]): boolean {
    const p = this.state.player;
    if (getAlignmentBranch(p.alignment) !== 'righteous' || p.companionCooldown > 0) return false;
    p.companionCooldown = 60;
    const ally = this.createEnemyFromTemplate(
      ENEMY_TEMPLATES.dong_hanh,
      p.x + 55,
      p.y + 20,
      'ally',
      p.level
    );
    ally.lifetime = 35;
    this.state.enemies.push(ally);
    events.push({ type: 'toast', key: 'toast.allySummoned', tone: 'success' });
    return true;
  }

  usePotion(kind: 'hp' | 'mp'): boolean {
    const p = this.state.player;
    if (kind === 'hp') {
      if (p.hpPotions <= 0 || p.hp >= this.state.derived.maxHp) return false;
      p.hpPotions -= 1;
      p.hp = Math.min(this.state.derived.maxHp, p.hp + Math.round(this.state.derived.maxHp * 0.5));
      return true;
    }
    if (p.mpPotions <= 0 || p.mp >= this.state.derived.maxMp) return false;
    p.mpPotions -= 1;
    p.mp = Math.min(this.state.derived.maxMp, p.mp + Math.round(this.state.derived.maxMp * 0.55));
    return true;
  }

  allocatePotential(stat: 'sucManh' | 'thanPhap' | 'sinhKhi' | 'noiCong' | 'auto'): void {
    const p = this.state.player;
    if (p.unspentPotential <= 0) return;
    if (stat === 'auto') {
      const weights = SECTS[p.sect].suggestedPotential;
      const keys: ('sucManh' | 'thanPhap' | 'sinhKhi' | 'noiCong')[] = ['sucManh', 'thanPhap', 'sinhKhi', 'noiCong'];
      let idx = 0;
      while (p.unspentPotential > 0) {
        const k = keys[idx % keys.length];
        if (weights[k] > 0) {
          p.potential[k] += 1;
          p.unspentPotential -= 1;
        }
        idx += 1;
      }
    } else {
      p.potential[stat] += 1;
      p.unspentPotential -= 1;
    }
    this.state.derived = computeDerivedStats(p);
  }

  upgradeMeridian(id: MeridianId): boolean {
    const p = this.state.player;
    const def = MERIDIANS.find((m) => m.id === id);
    if (!def) return false;
    const cur = p.meridians[id] ?? 0;
    if (cur >= def.maxLevel) return false;
    const cost = Math.round(def.baseCost * (cur + 1));
    if (p.chanKhi < cost) return false;
    p.chanKhi -= cost;
    p.meridians[id] = cur + 1;
    this.state.derived = computeDerivedStats(p);
    advanceQuestProgress(p, 'meridian', 1);
    return true;
  }

  equipItem(itemId: string): boolean {
    const p = this.state.player;
    const idx = p.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return false;
    const item = p.inventory[idx];
    const prev = p.equipment[item.slot];
    p.equipment[item.slot] = item;
    p.inventory.splice(idx, 1);
    if (prev) p.inventory.push(prev);
    this.state.derived = computeDerivedStats(p);
    if (this.state.derived.activeHiddenSlots.length > 0) {
      advanceQuestProgress(p, 'hidden_equip', 1);
    }
    return true;
  }

  enhanceItem(itemId: string): EnhanceResult | null {
    const p = this.state.player;
    const target =
      Object.values(p.equipment).find((i) => i?.id === itemId) ??
      p.inventory.find((i) => i.id === itemId);
    if (!target) return null;
    const cost = getEnhanceCost(target.enhanceLevel);
    const tierIdx = cost.tinhTier - 1;
    const res = attemptEnhance(target, p.silver, p.huyenTinhTiers[tierIdx]);
    if (res.attempted) {
      p.silver -= res.silverSpent;
      p.huyenTinhTiers[tierIdx] -= res.tinhSpent;
      p.huyenTinh = p.huyenTinhTiers[0];
      this.state.derived = computeDerivedStats(p);
      advanceQuestProgress(p, 'enhance', 1);
      this.advanceSideQuests('enhance', 1);
    }
    return res;
  }

  salvageLowGear(maxRarity: Rarity = 'rare'): { silver: number; tinh: number; count: number } {
    const p = this.state.player;
    const res = salvageItems(p.inventory, maxRarity);
    p.inventory = res.kept;
    p.silver += res.silver;
    p.huyenTinhTiers[0] += res.tinh;
    p.huyenTinh = p.huyenTinhTiers[0];
    return { silver: res.silver, tinh: res.tinh, count: res.count };
  }

  equipManual(slot: 0 | 1, manualId: ManualId | null): boolean {
    const p = this.state.player;
    if (slot === 0 && p.level < 3 && manualId !== null) return false;
    if (slot === 1 && p.level < 10 && manualId !== null) return false;
    if (manualId !== null) {
      if (!p.unlockedManuals.includes(manualId)) return false;
      const otherSlot = slot === 0 ? 1 : 0;
      if (p.equippedManuals[otherSlot] === manualId) p.equippedManuals[otherSlot] = null;
    }
    p.equippedManuals[slot] = manualId;
    this.state.derived = computeDerivedStats(p);
    return true;
  }

  unlockManualWithChanKhi(manualId: ManualId, events: GameEvent[]): boolean {
    const p = this.state.player;
    const def = MANUALS[manualId];
    if (p.unlockedManuals.includes(manualId)) return false;
    const branch = getAlignmentBranch(p.alignment);
    if (def.alignmentReq === 'righteous' && branch !== 'righteous') return false;
    if (def.alignmentReq === 'demonic' && branch !== 'demonic') return false;
    const cost = 180;
    if (p.chanKhi < cost) {
      events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      return false;
    }
    p.chanKhi -= cost;
    return unlockManual(p, manualId, events);
  }

  buyShopItem(shopId: 'hp_potion' | 'mp_potion' | 'boss_token' | 'dungeon_key' | 'ma_thao' | 'tay_luyen'): boolean {
    const p = this.state.player;
    const item = SHOP_ITEMS.find((s) => s.id === shopId);
    if (!item) return false;
    const discount = getAlignmentBranch(p.alignment) === 'righteous' ? 0.85 : 1.0;
    const price = Math.round(item.price * discount);
    if (p.silver < price) return false;
    p.silver -= price;
    if (shopId === 'hp_potion') p.hpPotions += 1;
    else if (shopId === 'mp_potion') p.mpPotions += 1;
    else if (shopId === 'boss_token') p.bossTokens += 1;
    else if (shopId === 'dungeon_key') p.dungeonKeys += 1;
    else if (shopId === 'ma_thao') p.maThao += 1;
    else p.tayLuyenDa += 1;
    return true;
  }

  changeSect(sect: SectId, events: GameEvent[]): void {
    const p = this.state.player;
    if (p.sect === sect) return;
    p.sect = sect;
    p.cooldowns = { basic: 0, s1: 0, s2: 0, ult: 0 };
    this.state.derived = computeDerivedStats(p);
    p.hp = Math.min(this.state.derived.maxHp, p.hp);
    p.mp = Math.min(this.state.derived.maxMp, p.mp);
    events.push({ type: 'toast', key: 'toast.sectChanged', params: { sect: `sect.${sect}.name` }, tone: 'gold' });
  }

  claimQuest(events: GameEvent[]): boolean {
    return claimActiveQuestReward(this.state, events);
  }

  resolveActiveEncounter(choiceIndex: 0 | 1, events: GameEvent[]): boolean {
    return resolveEncounter(
      this.state,
      choiceIndex,
      () => {
        const map = MAPS[this.state.mapId];
        const eliteId = map.eliteId ?? 'hac_phong_elite';
        const p = this.state.player;
        const elite = this.createEnemyFromTemplate(
          ENEMY_TEMPLATES[eliteId],
          Math.min(map.width - 100, p.x + 150),
          p.y,
          'enemy',
          Math.max(5, p.level)
        );
        this.state.enemies.push(elite);
      },
      events
    );
  }

  private handleEnemyDeath(enemy: EnemyEntity, events: GameEvent[]): void {
    const p = this.state.player;
    const map = MAPS[this.state.mapId];

    if (enemy.faction === 'ally') {
      if (this.state.tongKim.active) this.state.tongKim.jinScore += 15;
      return;
    }

    p.statsTracked.kills += 1;
    grantPlayerExp(this.state, enemy.expReward, events);
    p.chanKhi += enemy.chanKhiReward;
    advanceQuestProgress(p, 'kill', 1, { mapId: this.state.mapId });
    this.advanceSideQuests('kill', 1, this.state.mapId);

    if (enemy.silverReward > 0) {
      this.state.loot.push({
        uid: nextUid('lt'),
        x: enemy.x + (Math.random() - 0.5) * 32,
        y: enemy.y + (Math.random() - 0.5) * 32,
        kind: 'silver',
        amount: enemy.silverReward,
        age: 0,
      });
    }

    if (enemy.tier !== 'normal' || Math.random() < 0.24) {
      const tinhAmt = enemy.tier === 'boss' ? 4 : enemy.tier === 'elite' || enemy.tier === 'bounty' ? 2 : 1;
      this.state.loot.push({
        uid: nextUid('lt'),
        x: enemy.x + (Math.random() - 0.5) * 40,
        y: enemy.y + (Math.random() - 0.5) * 40,
        kind: 'tinh',
        amount: tinhAmt,
        age: 0,
      });
    }

    // Gem & Mã Thảo drops from Elites & Bosses
    if (enemy.tier === 'boss' || (enemy.tier === 'elite' && Math.random() < 0.35)) {
      this.state.loot.push({
        uid: nextUid('lt'),
        x: enemy.x + 22,
        y: enemy.y - 12,
        kind: 'gem',
        gem: generateGem(enemy.tier === 'boss' && enemy.level >= 30 ? 2 : 1),
        age: 0,
      });
      this.state.loot.push({
        uid: nextUid('lt'),
        x: enemy.x - 22,
        y: enemy.y + 12,
        kind: 'ma_thao',
        amount: enemy.tier === 'boss' ? 3 : 1,
        age: 0,
      });
    }

    const dropChance =
      enemy.tier === 'boss' || enemy.tier === 'bounty'
        ? 1.0
        : enemy.tier === 'elite' || enemy.tier === 'tong_kim_captain'
          ? 0.72
          : 0.22;

    if (Math.random() < dropChance) {
      const r = Math.random();
      let rarity: Rarity = 'common';
      if (enemy.tier === 'boss') rarity = r < 0.48 ? 'legendary' : 'epic';
      else if (enemy.tier === 'bounty') rarity = r < 0.25 ? 'legendary' : r < 0.7 ? 'epic' : 'rare';
      else if (enemy.tier === 'elite') rarity = r < 0.14 ? 'legendary' : r < 0.5 ? 'epic' : 'rare';
      else rarity = r < 0.12 ? 'rare' : r < 0.45 ? 'fine' : 'common';

      const item = generateEquipment(enemy.level, rarity);
      this.state.loot.push({
        uid: nextUid('lt'),
        x: enemy.x + (Math.random() - 0.5) * 44,
        y: enemy.y + (Math.random() - 0.5) * 44,
        kind: 'item',
        item,
        age: 0,
      });
      events.push({ type: 'loot_drop', x: enemy.x, y: enemy.y, rarity, isGold: rarity === 'legendary' });
    }

    if (enemy.dropManual && !p.unlockedManuals.includes(enemy.dropManual)) {
      this.state.loot.push({
        uid: nextUid('lt'),
        x: enemy.x,
        y: enemy.y - 18,
        kind: 'manual',
        manualId: enemy.dropManual,
        age: 0,
      });
      events.push({ type: 'loot_drop', x: enemy.x, y: enemy.y, rarity: 'legendary', isGold: true });
    }

    if (enemy.tier === 'boss' && map.mode === 'field') {
      this.state.bossActive = false;
      this.state.bossMeter = 0;
      p.statsTracked.bossKills += 1;
      p.knb += 25;
      p.thongBao += 15;
      advanceQuestProgress(p, 'boss', 1, { bossId: enemy.templateId });
      this.advanceSideQuests('boss', 1, this.state.mapId);

      // Boss defeat banter & automatic Post-Boss Story Cutscene!
      const banter = BOSS_BANTERS[enemy.templateId];
      if (banter) {
        events.push({
          type: 'banter',
          speakerKey: banter.speakerKey,
          portrait: banter.portrait,
          textKey: banter.defeatKey,
          tone: 'boss',
        });
      }
      const postSceneId = POST_BOSS_CUTSCENE[enemy.templateId];
      if (postSceneId && !p.seenCutscenes.includes(postSceneId)) {
        p.seenCutscenes.push(postSceneId);
        events.push({ type: 'cutscene_open', cutsceneId: postSceneId });
      }
    } else if (map.mode === 'field' && !this.state.bossActive) {
      const gain = enemy.tier === 'elite' ? 18 : 6;
      this.state.bossMeter = Math.min(100, this.state.bossMeter + gain);
      if (this.state.bossMeter >= 100) {
        this.summonMapBoss(false, events);
      }
    }

    if (enemy.tier === 'elite') {
      advanceQuestProgress(p, 'break', 1);
    }

    if (this.state.tongKim.active) {
      const meritGain =
        enemy.tier === 'tong_kim_general' ? 600 : enemy.tier === 'tong_kim_captain' ? 120 : 25;
      this.state.tongKim.merit += meritGain;
      this.state.tongKim.songScore += meritGain;
      this.state.tongKim.kills += 1;
      if (enemy.tier === 'tong_kim_general') {
        this.finishTongKim(events);
      }
    }

    if (this.state.loiDai.active && enemy.tier === 'loi_dai_master') {
      this.finishLoiDai(true, events);
    }
  }

  private finishTongKim(events: GameEvent[]): void {
    const tk = this.state.tongKim;
    if (tk.finished) return;
    tk.active = false;
    tk.finished = true;
    const p = this.state.player;
    p.tongKimBestMerit = Math.max(p.tongKimBestMerit, tk.merit);

    const rankKey =
      tk.merit >= 900
        ? 'result.rank.dai_tuong'
        : tk.merit >= 550
          ? 'result.rank.pho_tuong'
          : tk.merit >= 320
            ? 'result.rank.thong_linh'
            : tk.merit >= 150
              ? 'result.rank.hieu_uy'
              : 'result.rank.binh_si';

    const silver = 280 + Math.round(tk.merit * 1.15);
    const tinh = 2 + Math.floor(tk.merit / 160);
    const chanKhi = 110 + Math.round(tk.merit * 0.35);
    const exp = 320 + Math.round(tk.merit * 1.25);
    const rewardRarity: Rarity = tk.merit >= 600 ? 'legendary' : tk.merit >= 260 ? 'epic' : 'rare';
    const item = generateEquipment(p.level + 1, rewardRarity);

    p.silver += silver;
    p.knb += Math.round(15 + tk.merit / 40);
    p.huyenTinhTiers[0] += tinh;
    p.huyenTinh = p.huyenTinhTiers[0];
    p.chanKhi += chanKhi;
    grantPlayerExp(this.state, exp, events);
    if (p.inventory.length < 40) p.inventory.push(item);

    tk.rankKey = rankKey;
    tk.rewards = { silver, tinh, chanKhi, exp, item };
    advanceQuestProgress(p, 'tong_kim', 1);
    events.push({ type: 'mode_finish', mode: 'tong_kim' });
  }

  private finishLoiDai(victory: boolean, events: GameEvent[]): void {
    const ld = this.state.loiDai;
    if (ld.finished) return;
    ld.active = false;
    ld.finished = true;
    ld.victory = victory;
    const p = this.state.player;

    if (victory) {
      const def = LOI_DAI_TIERS[Math.min(LOI_DAI_TIERS.length - 1, ld.tier - 1)];
      p.loiDaiHighestTier = Math.max(p.loiDaiHighestTier, ld.tier);
      p.silver += def.rewardSilver;
      p.knb += 20 + ld.tier * 8;
      p.huyenTinhTiers[0] += def.rewardTinh;
      p.huyenTinh = p.huyenTinhTiers[0];
      p.chanKhi += def.rewardChanKhi;
      grantPlayerExp(this.state, def.rewardExp, events);
      const item = generateEquipment(p.level + 1, ld.tier >= 3 ? 'legendary' : 'epic');
      if (p.inventory.length < 40) p.inventory.push(item);
      let manualId: ManualId | undefined;
      if (ld.tier === 2 && !p.unlockedManuals.includes('doc_co')) {
        unlockManual(p, 'doc_co', events);
        manualId = 'doc_co';
      }
      ld.rewards = {
        silver: def.rewardSilver,
        tinh: def.rewardTinh,
        chanKhi: def.rewardChanKhi,
        exp: def.rewardExp,
        manualId,
        item,
      };
      advanceQuestProgress(p, 'loi_dai', 1);
    }
    events.push({ type: 'mode_finish', mode: 'loi_dai' });
  }

  step(rawDt: number, input: InputState): GameEvent[] {
    const events: GameEvent[] = [];
    if (this.state.paused) return events;

    const clampedDt = Math.min(0.05, Math.max(0, rawDt));

    // Tick Marketplace consignment sales even while fighting
    for (const pl of this.state.market.playerListings) {
      if (!pl.sold) {
        pl.remainingSec = Math.max(0, pl.remainingSec - clampedDt);
        if (pl.remainingSec === 0) {
          pl.sold = true;
          events.push({ type: 'toast', key: 'market.claimSale', params: { price: pl.askPrice }, tone: 'gold' });
        }
      }
    }

    if (this.state.cinematicFlashTimer > 0) {
      this.state.cinematicFlashTimer = Math.max(0, this.state.cinematicFlashTimer - clampedDt);
      if (this.state.cinematicFlashTimer === 0) this.state.cinematicCalloutKey = null;
    }
    if (this.state.shakeTimer > 0) {
      this.state.shakeTimer = Math.max(0, this.state.shakeTimer - clampedDt);
    }
    if (this.state.hitStopTimer > 0) {
      this.state.hitStopTimer = Math.max(0, this.state.hitStopTimer - clampedDt);
      return events;
    }
    if (this.state.slowMoTimer > 0) {
      this.state.slowMoTimer = Math.max(0, this.state.slowMoTimer - clampedDt);
      if (this.state.slowMoTimer === 0) this.state.timeScale = 1.0;
    }

    const dt = clampedDt * this.state.timeScale;
    this.state.time += dt;

    const p = this.state.player;
    const map = MAPS[this.state.mapId];
    this.state.derived = computeDerivedStats(p);

    const cdTick = this.state.rageActiveTimer > 0 ? dt * 1.45 : dt;
    for (const slot of ['basic', 's1', 's2', 'ult'] as SkillSlot[]) {
      p.cooldowns[slot] = Math.max(0, p.cooldowns[slot] - cdTick);
    }
    if (this.state.comboTimer > 0) {
      this.state.comboTimer = Math.max(0, this.state.comboTimer - dt);
      if (this.state.comboTimer === 0) this.state.comboCount = 0;
    }
    if (this.state.rageActiveTimer > 0) {
      this.state.rageActiveTimer = Math.max(0, this.state.rageActiveTimer - dt);
    }
    if (this.state.playerMotion.levelUpPillarTimer > 0) {
      this.state.playerMotion.levelUpPillarTimer = Math.max(0, this.state.playerMotion.levelUpPillarTimer - dt);
    }
    if (this.state.onlineGiftTimer > 0) {
      this.state.onlineGiftTimer = Math.max(0, this.state.onlineGiftTimer - dt);
    }
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.comboResetTimer > 0) {
      p.comboResetTimer -= dt;
      if (p.comboResetTimer <= 0) p.comboStep = 0;
    }
    if (p.guaranteedCritTimer > 0) p.guaranteedCritTimer = Math.max(0, p.guaranteedCritTimer - dt);
    if (p.counterBuffTimer > 0) p.counterBuffTimer = Math.max(0, p.counterBuffTimer - dt);
    if (p.aspdBuffTimer > 0) p.aspdBuffTimer = Math.max(0, p.aspdBuffTimer - dt);
    if (p.companionCooldown > 0) p.companionCooldown = Math.max(0, p.companionCooldown - dt);
    if (p.manualOverrideTimer > 0) p.manualOverrideTimer = Math.max(0, p.manualOverrideTimer - dt);

    if (p.dashCharges < this.state.derived.maxDashCharges) {
      p.dashRechargeTimer += dt;
      if (p.dashRechargeTimer >= this.state.derived.dashCooldown) {
        p.dashRechargeTimer = 0;
        p.dashCharges += 1;
      }
    } else {
      p.dashRechargeTimer = 0;
    }

    p.mp = Math.min(this.state.derived.maxMp, p.mp + this.state.derived.mpRegen * dt);
    if (map.safeZone) {
      p.hp = Math.min(this.state.derived.maxHp, p.hp + this.state.derived.maxHp * 0.15 * dt);
    }

    if (hasManualEquipped(p, 'dich_can')) {
      p.cleanseTimer += dt;
      if (p.cleanseTimer >= 12) {
        p.cleanseTimer = 0;
        p.hp = Math.min(this.state.derived.maxHp, p.hp + Math.round(this.state.derived.maxHp * 0.05));
      }
    }

    const hasManualInput =
      Math.hypot(input.moveX, input.moveY) > 0.1 ||
      input.basicHeld ||
      input.skill1Pressed ||
      input.skill2Pressed ||
      input.ultPressed ||
      input.dashPressed ||
      input.clickTarget !== null;

    if (hasManualInput) {
      p.manualOverrideTimer = 1.2;
      if (Math.hypot(input.moveX, input.moveY) > 0.1 || input.clickTarget !== null) {
        this.state.autoPath = null;
      }
    }

    // Movement vector (Manual > Auto-Path > Auto-Combat)
    let mx = input.moveX;
    let my = input.moveY;
    if (Math.hypot(mx, my) <= 0.05 && input.clickTarget) {
      const dx = input.clickTarget.x - p.x;
      const dy = input.clickTarget.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 14) {
        mx = dx / d;
        my = dy / d;
      }
    }

    // Active Quest Auto-Pathing guidance
    if (Math.hypot(mx, my) <= 0.05 && this.state.autoPath?.active) {
      const ap = this.state.autoPath;
      const dx = ap.targetX - p.x;
      const dy = ap.targetY - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= 48) {
        this.state.autoPath = null;
        if (ap.arriveAction === 'npc' && ap.npcRole) {
          events.push({ type: 'npc_open', role: ap.npcRole });
        } else if (ap.arriveAction === 'combat') {
          p.mounted = false;
          p.autoCombat = true;
        }
      } else {
        mx = dx / d;
        my = dy / d;
      }
    }

    if (Math.hypot(mx, my) <= 0.05 && p.autoCombat && p.manualOverrideTimer <= 0) {
      const autoMove = runPlayerAutoCombat(this.state, dt, map, events);
      mx = autoMove.moveX;
      my = autoMove.moveY;
    }

    if (input.dashPressed) {
      p.mounted = false;
      executePlayerDash(this.state, mx, my, events);
    }

    const activeSpeed = p.mounted && p.activeMount ? this.state.derived.mountedSpeed : this.state.derived.moveSpeed;
    const prevPlayerX = p.x;
    const prevPlayerY = p.y;

    if (this.state.playerMotion.attackAnimTimer > 0) {
      this.state.playerMotion.attackAnimTimer = Math.max(0, this.state.playerMotion.attackAnimTimer - dt);
    }

    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      const next = resolveObstacleCollision(
        p.x + p.dashDirX * 820 * dt,
        p.y + p.dashDirY * 820 * dt,
        20,
        map
      );
      p.x = next.x;
      p.y = next.y;
    } else if (Math.hypot(mx, my) > 0.05) {
      const mag = Math.min(1, Math.hypot(mx, my));
      const nx = mx / (Math.hypot(mx, my) || 1);
      const ny = my / (Math.hypot(mx, my) || 1);
      const next = resolveObstacleCollision(
        p.x + nx * activeSpeed * mag * dt,
        p.y + ny * activeSpeed * mag * dt,
        20,
        map
      );
      p.x = next.x;
      p.y = next.y;
      p.facing = Math.atan2(ny, nx);
    }

    // Update fluid PlayerMotionState for procedural walk/gallop/lean animations
    const safeDt = Math.max(0.001, dt);
    const mvx = (p.x - prevPlayerX) / safeDt;
    const mvy = (p.y - prevPlayerY) / safeDt;
    const speedMag = Math.hypot(mvx, mvy);
    this.state.playerMotion.vx = mvx;
    this.state.playerMotion.vy = mvy;
    this.state.playerMotion.speedRatio = Math.min(1.5, speedMag / Math.max(1, this.state.derived.moveSpeed));
    if (speedMag > 15) {
      this.state.playerMotion.walkCycle += dt * (p.mounted ? 13.5 : 10.5) * Math.min(1.3, this.state.playerMotion.speedRatio);
      const lastPt = this.state.playerMotion.trail[0];
      if (!lastPt || dist(lastPt.x, lastPt.y, p.x, p.y) >= 10) {
        this.state.playerMotion.trail.unshift({ x: p.x, y: p.y, age: 0 });
        if (this.state.playerMotion.trail.length > 14) this.state.playerMotion.trail.pop();
      }
    }
    for (let i = this.state.playerMotion.trail.length - 1; i >= 0; i--) {
      this.state.playerMotion.trail[i].age += dt;
      if (this.state.playerMotion.trail[i].age > 0.45) this.state.playerMotion.trail.splice(i, 1);
    }

    // Zone Entry Detection across huge multi-zone maps!
    if (map.zones && map.zones.length > 0) {
      const z = map.zones.find(
        (zn) => p.x >= zn.x && p.x <= zn.x + zn.w && p.y >= zn.y && p.y <= zn.y + zn.h
      );
      if (z && z.id !== this.state.currentZoneId) {
        this.state.currentZoneId = z.id;
        events.push({
          type: 'zone_enter',
          zoneNameKey: z.nameKey,
          minLevel: z.minLevel,
          maxLevel: z.maxLevel,
        });
      }
    }

    // Interactive World Exploration Treasure Chests
    for (const ch of this.state.chests) {
      if (ch.opened) {
        ch.respawnTimer -= dt;
        if (ch.respawnTimer <= 0) ch.opened = false;
        continue;
      }
      if (dist(p.x, p.y, ch.x, ch.y) <= 56) {
        ch.opened = true;
        ch.respawnTimer = 75;
        const isGold = ch.tier === 'gold';
        const silver = isGold ? 180 + p.level * 16 : 80 + p.level * 9;
        const knb = isGold ? 12 : 4;
        p.silver += silver;
        p.knb += knb;
        p.huyenTinhTiers[0] += isGold ? 2 : 1;
        p.huyenTinh = p.huyenTinhTiers[0];
        if (isGold) p.maThao += 2;
        if (isGold && p.inventory.length < 40 && Math.random() < 0.55) {
          p.inventory.push(generateEquipment(Math.max(p.level, map.minLevel), Math.random() < 0.3 ? 'epic' : 'rare'));
        }
        events.push({ type: 'chest_open', x: ch.x, y: ch.y, tier: ch.tier, silver, knb });
        events.push({
          type: 'toast',
          key: 'toast.chestOpened',
          params: { silver, knb },
          tone: 'gold',
        });
      }
    }

    const resolveAimAngle = (): number => {
      if (input.aimAngle !== null) return input.aimAngle;
      let nearest: EnemyEntity | null = null;
      let best = 380;
      for (const e of this.state.enemies) {
        if (e.faction !== 'enemy' || e.hp <= 0) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        if (d < best) {
          best = d;
          nearest = e;
        }
      }
      return nearest ? Math.atan2(nearest.y - p.y, nearest.x - p.x) : p.facing;
    };

    if (!map.safeZone && (input.ultPressed || input.skill2Pressed || input.skill1Pressed || input.basicHeld)) {
      p.mounted = false;
      const aim = resolveAimAngle();
      if (input.ultPressed) executePlayerSkill(this.state, 'ult', aim, events);
      if (input.skill2Pressed) executePlayerSkill(this.state, 's2', aim, events);
      if (input.skill1Pressed) executePlayerSkill(this.state, 's1', aim, events);
      if (input.basicHeld) executePlayerSkill(this.state, 'basic', aim, events);
    }

    if (
      input.interactPressed &&
      this.state.encounterNode &&
      dist(p.x, p.y, this.state.encounterNode.x, this.state.encounterNode.y) < 95
    ) {
      this.state.activeEncounterId = this.state.encounterNode.encounterId;
      events.push({ type: 'encounter_open', encounterId: this.state.encounterNode.encounterId });
    }

    const reactionsBefore = p.statsTracked.reactions;
    const breaksBefore = p.statsTracked.breaks;

    // Projectiles
    for (let i = this.state.projectiles.length - 1; i >= 0; i--) {
      const proj = this.state.projectiles[i];
      proj.lifetime -= dt;

      if (proj.homingTargetId) {
        const tgt = this.state.enemies.find((e) => e.uid === proj.homingTargetId && e.hp > 0);
        if (tgt) {
          const ang = Math.atan2(tgt.y - proj.y, tgt.x - proj.x);
          const spd = Math.hypot(proj.vx, proj.vy);
          proj.vx = Math.cos(ang) * spd;
          proj.vy = Math.sin(ang) * spd;
        }
      }

      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      let remove = proj.lifetime <= 0 || proj.x < 0 || proj.y < 0 || proj.x > map.width || proj.y > map.height;

      if (!remove) {
        if (proj.owner === 'player') {
          for (const e of this.state.enemies) {
            if (e.faction !== 'enemy' || e.hp <= 0 || proj.hitIds.includes(e.uid)) continue;
            if (dist(proj.x, proj.y, e.x, e.y) <= proj.radius + e.radius) {
              proj.hitIds.push(e.uid);
              applyPlayerHitToEnemy(
                this.state,
                e,
                {
                  element: proj.element,
                  secondaryElement: proj.secondaryElement,
                  damage: proj.damage,
                  postureDamage: proj.postureDamage,
                  interrupt: proj.interrupt,
                  slowAmount: proj.element === 'thuy' ? 0.3 : 0,
                },
                events
              );
              if (!proj.piercing) {
                remove = true;
                break;
              }
            }
          }
        } else if (proj.owner === 'enemy') {
          if (dist(proj.x, proj.y, p.x, p.y) <= proj.radius + 18) {
            const dummy = this.state.enemies.find((e) => e.faction === 'enemy') ?? null;
            if (dummy) applyEnemyHitToPlayer(this.state, dummy, proj.damage, events);
            remove = true;
          }
        } else if (proj.owner === 'ally') {
          for (const e of this.state.enemies) {
            if (e.faction !== 'enemy' || e.hp <= 0) continue;
            if (dist(proj.x, proj.y, e.x, e.y) <= proj.radius + e.radius) {
              e.hp = Math.max(0, e.hp - Math.round(proj.damage * 0.8));
              e.hitFlash = 0.1;
              remove = true;
              break;
            }
          }
        }
      }

      if (remove) this.state.projectiles.splice(i, 1);
    }

    // Hazards
    for (let i = this.state.hazards.length - 1; i >= 0; i--) {
      const hz = this.state.hazards[i];
      hz.remaining -= dt;
      hz.tickTimer -= dt;
      if (hz.tickTimer <= 0) {
        hz.tickTimer = 0.45;
        if (hz.owner === 'player') {
          for (const e of this.state.enemies) {
            if (e.faction !== 'enemy' || e.hp <= 0) continue;
            if (dist(hz.x, hz.y, e.x, e.y) <= hz.radius + e.radius) {
              applyPlayerHitToEnemy(
                this.state,
                e,
                {
                  element: hz.element,
                  damage: hz.dps * 0.45,
                  postureDamage: 4,
                  interrupt: false,
                  slowAmount: hz.slowAmount,
                  isReactionDmg: hz.kind === 'magma',
                },
                events
              );
            }
          }
        }
      }
      if (hz.remaining <= 0) this.state.hazards.splice(i, 1);
    }

    // Enemies
    for (let i = this.state.enemies.length - 1; i >= 0; i--) {
      const e = this.state.enemies[i];
      if (e.hp > 0) updateEnemyAI(this.state, e, dt, map, events);
      if (e.hp <= 0) {
        this.handleEnemyDeath(e, events);
        this.state.enemies.splice(i, 1);
      }
    }

    const reactionDelta = p.statsTracked.reactions - reactionsBefore;
    if (reactionDelta > 0) advanceQuestProgress(p, 'reaction', reactionDelta);
    const breakDelta = p.statsTracked.breaks - breaksBefore;
    if (breakDelta > 0) advanceQuestProgress(p, 'break', breakDelta);

    // Loot Magnet Pickup
    for (let i = this.state.loot.length - 1; i >= 0; i--) {
      const lt = this.state.loot[i];
      lt.age += dt;
      const d = dist(p.x, p.y, lt.x, lt.y);
      if (d < 140 && d > 24) {
        lt.x += ((p.x - lt.x) / d) * 340 * dt;
        lt.y += ((p.y - lt.y) / d) * 340 * dt;
      }
      if (d <= 36) {
        if (lt.kind === 'silver' && lt.amount) {
          p.silver += lt.amount;
          events.push({ type: 'loot_pickup', labelKey: 'hud.silver', amount: lt.amount });
        } else if (lt.kind === 'tinh' && lt.amount) {
          p.huyenTinhTiers[0] += lt.amount;
          p.huyenTinh = p.huyenTinhTiers[0];
          events.push({ type: 'loot_pickup', labelKey: 'hud.tinh', amount: lt.amount });
        } else if (lt.kind === 'gem' && lt.gem) {
          p.gems.push(lt.gem);
          events.push({ type: 'loot_pickup', labelKey: `forge.gem.${lt.gem.kind}` });
        } else if (lt.kind === 'ma_thao' && lt.amount) {
          p.maThao += lt.amount;
          events.push({ type: 'loot_pickup', labelKey: 'shop.ma_thao.name', amount: lt.amount });
        } else if (lt.kind === 'item' && lt.item) {
          if (p.inventory.length < 40) {
            p.inventory.push(lt.item);
            events.push({ type: 'loot_pickup', labelKey: lt.item.nameKey, rarity: lt.item.rarity });
          } else {
            p.silver += 55;
          }
        } else if (lt.kind === 'manual' && lt.manualId) {
          unlockManual(p, lt.manualId, events);
        }
        this.state.loot.splice(i, 1);
      } else if (lt.age > 45) {
        this.state.loot.splice(i, 1);
      }
    }

    // Field Spawning & Encounters (Multi-zone scaling across huge 3600x2400 maps!)
    if (map.mode === 'field') {
      this.state.mobSpawnTimer -= dt;
      const normalCount = this.state.enemies.filter((e) => e.faction === 'enemy' && e.tier !== 'boss').length;
      const cap = map.zones ? 20 : 9;
      if (this.state.mobSpawnTimer <= 0 && normalCount < cap) {
        this.state.mobSpawnTimer = 2.6;
        if (map.zones && map.zones.length > 0) {
          const z = map.zones[Math.floor(Math.random() * map.zones.length)];
          const spawnElite =
            z.eliteId &&
            Math.random() < 0.18 &&
            this.state.enemies.filter((e) => e.tier === 'elite').length < 3;
          const id = spawnElite && z.eliteId ? z.eliteId : z.mobIds[Math.floor(Math.random() * z.mobIds.length)];
          const lv = spawnElite
            ? z.maxLevel
            : z.minLevel + Math.floor(Math.random() * (z.maxLevel - z.minLevel + 1));
          const pos = this.randomPositionInZone(map.id, z);
          this.state.enemies.push(this.createEnemyFromTemplate(ENEMY_TEMPLATES[id], pos.x, pos.y, 'enemy', lv));
        } else {
          const spawnElite = map.eliteId && Math.random() < 0.18 && !this.state.enemies.some((e) => e.tier === 'elite');
          const id = spawnElite && map.eliteId ? map.eliteId : map.mobIds[Math.floor(Math.random() * map.mobIds.length)];
          const pos = this.randomFieldPosition(map.id);
          this.state.enemies.push(this.createEnemyFromTemplate(ENEMY_TEMPLATES[id], pos.x, pos.y));
        }
      }

      if (!this.state.encounterNode) {
        this.state.encounterSpawnTimer -= dt;
        if (this.state.encounterSpawnTimer <= 0) {
          this.state.encounterSpawnTimer = 55;
          const enc = ENCOUNTERS[Math.floor(Math.random() * ENCOUNTERS.length)];
          const pos = this.randomFieldPosition(map.id);
          this.state.encounterNode = {
            uid: nextUid('enc'),
            encounterId: enc.id,
            x: pos.x,
            y: pos.y,
            remaining: 50,
          };
          events.push({ type: 'toast', key: 'toast.encounterSpawned', tone: 'gold' });
        }
      } else {
        this.state.encounterNode.remaining -= dt;
        if (this.state.encounterNode.remaining <= 0) this.state.encounterNode = null;
      }

      if (getAlignmentBranch(p.alignment) === 'demonic') {
        this.state.bountyTimer -= dt;
        if (this.state.bountyTimer <= 0 && !this.state.enemies.some((e) => e.tier === 'bounty')) {
          this.state.bountyTimer = 90;
          const pos = this.randomFieldPosition(map.id);
          const bh = this.createEnemyFromTemplate(ENEMY_TEMPLATES.bo_khoai, pos.x, pos.y, 'enemy', Math.max(8, p.level + 1));
          this.state.enemies.push(bh);
          events.push({ type: 'toast', key: 'toast.bountySpawned', tone: 'danger' });
        }
      }
    }

    // Dungeon Multi-Floor Tick + Per-Dungeon Environmental Mechanics
    if (this.state.dungeon.active) {
      const dg = this.state.dungeon;
      const def = DUNGEONS[dg.dungeonId];
      dg.timeRemaining = Math.max(0, dg.timeRemaining - dt);
      dg.mechanicTimer -= dt;
      if (dg.mechanicTimer <= 0) {
        dg.mechanicTimer = 6.5;
        const foe = this.state.enemies.find((e) => e.faction === 'enemy' && e.hp > 0);
        if (foe && def.mechanic === 'poison_mist') {
          this.state.hazards.push({
            uid: nextUid('hz'),
            owner: 'player',
            x: foe.x,
            y: foe.y,
            radius: 105,
            element: 'moc',
            dps: this.state.derived.atk * 0.42,
            tickTimer: 0.1,
            remaining: 4.0,
            maxRemaining: 4.0,
            kind: 'trap',
          });
        } else if (foe && def.mechanic === 'sword_rain') {
          this.state.hazards.push({
            uid: nextUid('hz'),
            owner: 'player',
            x: foe.x,
            y: foe.y,
            radius: 95,
            element: 'kim',
            dps: this.state.derived.atk * 0.55,
            tickTimer: 0.1,
            remaining: 3.0,
            maxRemaining: 3.0,
            kind: 'sword_array',
          });
        } else if (foe && def.mechanic === 'frost_altar') {
          this.state.hazards.push({
            uid: nextUid('hz'),
            owner: 'player',
            x: foe.x,
            y: foe.y,
            radius: 110,
            element: 'thuy',
            dps: this.state.derived.atk * 0.4,
            tickTimer: 0.1,
            remaining: 4.2,
            maxRemaining: 4.2,
            kind: 'frost_trail',
            slowAmount: 0.35,
          });
        }
      }

      const remainingEnemies = this.state.enemies.filter((e) => e.faction === 'enemy' && e.hp > 0).length;
      if (remainingEnemies === 0) {
        if (dg.floor < dg.maxFloors) {
          dg.floor += 1;
          p.hp = Math.min(this.state.derived.maxHp, p.hp + Math.round(this.state.derived.maxHp * 0.35));
          this.spawnDungeonFloor();
        } else {
          this.finishDungeon(true, events);
        }
      } else if (dg.timeRemaining <= 0) {
        this.finishDungeon(false, events);
      }
    }

    // Tong-Kim Tick
    if (this.state.tongKim.active) {
      const tk = this.state.tongKim;
      tk.timeRemaining = Math.max(0, tk.timeRemaining - dt);
      tk.waveTimer -= dt;
      if (tk.waveTimer <= 0) {
        tk.waveTimer = 14;
        this.spawnTongKimWave();
      }
      if (dist(p.x, p.y, 1000, 550) <= 130) {
        tk.flagProgress = Math.min(100, tk.flagProgress + 22 * dt);
        if (tk.flagProgress >= 60) tk.flagOwner = 'song';
      }
      tk.flagTickTimer += dt;
      if (tk.flagTickTimer >= 2.0) {
        tk.flagTickTimer = 0;
        if (tk.flagOwner === 'song') {
          tk.merit += 15;
          tk.songScore += 15;
        }
      }
      if (tk.timeRemaining <= 0) {
        this.finishTongKim(events);
      }
    }

    // Death Handling
    if (p.hp <= 0) {
      events.push({ type: 'player_death' });
      if (this.state.loiDai.active) {
        p.hp = this.state.derived.maxHp;
        this.finishLoiDai(false, events);
      } else if (this.state.dungeon.active) {
        p.hp = this.state.derived.maxHp;
        this.finishDungeon(false, events);
      } else if (this.state.tongKim.active) {
        p.hp = this.state.derived.maxHp;
        p.mp = this.state.derived.maxMp;
        p.x = MAPS.tong_kim.spawnX;
        p.y = MAPS.tong_kim.spawnY;
      } else {
        this.switchMap('ba_lang');
        events.push({ type: 'toast', key: 'toast.deathRespawn', tone: 'danger' });
      }
    }

    const lerp = Math.min(1, clampedDt * 8.5);
    this.state.cameraX += (p.x - this.state.cameraX) * lerp;
    this.state.cameraY += (p.y - this.state.cameraY) * lerp;

    return events;
  }

  getHudSnapshot(): HudSnapshot {
    const p = this.state.player;
    const d = this.state.derived;
    const map = MAPS[this.state.mapId];
    const sect = SECTS[p.sect];
    const q = getActiveQuest(p);

    const boss =
      this.state.enemies.find(
        (e) =>
          e.faction === 'enemy' &&
          (e.tier === 'boss' || e.tier === 'loi_dai_master' || e.tier === 'tong_kim_general')
      ) ?? null;

    const nearbyNpc = map.npcs.find((n) => dist(p.x, p.y, n.x, n.y) < 92) ?? null;
    const nearbyEncounter =
      this.state.encounterNode !== null &&
      dist(p.x, p.y, this.state.encounterNode.x, this.state.encounterNode.y) < 95;

    const cdScale = 1 - d.cdReduction;

    const currentZoneObj =
      map.zones?.find((z) => z.id === this.state.currentZoneId) ??
      map.zones?.find((z) => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) ??
      null;

    const targetEnemy =
      (this.state.targetEnemyUid
        ? this.state.enemies.find((e) => e.uid === this.state.targetEnemyUid && e.hp > 0 && e.faction === 'enemy')
        : null) ?? null;

    const activeSideQuests = (Object.keys(SIDE_QUESTS) as SideQuestId[])
      .filter((id) => p.sideQuests[id]?.accepted && !p.sideQuests[id]?.completed)
      .map((id) => ({
        id,
        titleKey: SIDE_QUESTS[id].titleKey,
        progress: p.sideQuests[id].progress,
        target: SIDE_QUESTS[id].targetCount,
        ready: p.sideQuests[id].progress >= SIDE_QUESTS[id].targetCount,
      }));

    return {
      name: p.name,
      sect: p.sect,
      element: sect.element,
      level: p.level,
      realmNameKey: getRealmForLevel(p.level).nameKey,
      exp: p.exp,
      expToNext: p.expToNext,
      hp: Math.round(p.hp),
      maxHp: d.maxHp,
      mp: Math.round(p.mp),
      maxMp: d.maxMp,
      shield: Math.round(p.shield),
      silver: p.silver,
      knb: p.knb,
      thongBao: p.thongBao,
      huyenTinh: p.huyenTinhTiers[0],
      chanKhi: p.chanKhi,
      maThao: p.maThao,
      dungeonKeys: p.dungeonKeys,
      dungeonPity: p.dungeonPity,
      lucThanhYBond: p.lucThanhYBond,
      loreShardCount: p.loreShards.length,
      unlockedEndings: [...p.unlockedEndings],
      activeEnding: p.activeEnding,
      hpPotions: p.hpPotions,
      mpPotions: p.mpPotions,
      bossTokens: p.bossTokens,
      alignment: p.alignment,
      alignmentBranch: getAlignmentBranch(p.alignment),
      unspentPotential: p.unspentPotential,
      combatPower: d.combatPower,
      mapId: this.state.mapId,
      safeZone: map.safeZone,
      playerX: Math.round(p.x),
      playerY: Math.round(p.y),
      currentZone: currentZoneObj
        ? { nameKey: currentZoneObj.nameKey, minLevel: currentZoneObj.minLevel, maxLevel: currentZoneObj.maxLevel }
        : null,
      comboCount: this.state.comboCount,
      comboTimer: this.state.comboTimer,
      rage: Math.round(this.state.rage),
      rageActiveTimer: this.state.rageActiveTimer,
      onlineGiftTimer: Math.ceil(this.state.onlineGiftTimer),
      onlineGiftReady: this.state.onlineGiftTimer <= 0,
      dailyCheckinClaimed: this.state.dailyCheckinClaimed,
      selectedTarget:
        targetEnemy && targetEnemy.tier !== 'boss' && targetEnemy.tier !== 'loi_dai_master'
          ? {
              nameKey: targetEnemy.nameKey,
              spriteKey: targetEnemy.spriteKey,
              element: targetEnemy.element,
              level: targetEnemy.level,
              tier: targetEnemy.tier,
              hp: Math.round(targetEnemy.hp),
              maxHp: targetEnemy.maxHp,
              relation: getElementCombatModifier(sect.element, targetEnemy.element).relation,
            }
          : null,
      bossMeter: Math.round(this.state.bossMeter),
      activeMount: p.activeMount,
      mounted: p.mounted,
      autoPathActive: Boolean(this.state.autoPath?.active),
      autoPathGuideKey: this.state.autoPath?.guideKey ?? null,
      cooldowns: { ...p.cooldowns },
      maxCooldowns: {
        basic: sect.skills.basic.cooldown / d.attackSpeed,
        s1: sect.skills.s1.cooldown * cdScale,
        s2: sect.skills.s2.cooldown * cdScale,
        ult: sect.skills.ult.cooldown * cdScale,
      },
      dashCharges: p.dashCharges,
      maxDashCharges: d.maxDashCharges,
      dashRechargeProgress: p.dashRechargeTimer / d.dashCooldown,
      autoCombat: p.autoCombat,
      companionCooldown: p.companionCooldown,
      counterBuffActive: p.counterBuffTimer > 0,
      guaranteedCritActive: p.guaranteedCritTimer > 0,
      activeBoss: boss
        ? {
            nameKey: boss.nameKey,
            spriteKey: boss.spriteKey,
            element: boss.element,
            hp: Math.round(boss.hp),
            maxHp: boss.maxHp,
            posture: Math.round(boss.posture),
            maxPosture: boss.maxPosture,
            staggered: boss.staggerTimer > 0,
            phase: boss.phase,
          }
        : null,
      nearbyNpc,
      nearbyEncounter,
      questChapter: q.chapter,
      questTitleKey: q.titleKey,
      questDescKey: q.descKey,
      questGuideKey: q.guideKey,
      questTargetMap: q.targetMap,
      questRewards: {
        exp: q.rewardExp,
        silver: q.rewardSilver,
        knb: q.rewardKnb,
        tinh: q.rewardTinh,
        chanKhi: q.rewardChanKhi,
        manualId: q.rewardManual,
        mountId: q.rewardMount,
      },
      questProgress: p.questProgress,
      questTarget: q.targetCount,
      questReady: p.questProgress >= q.targetCount,
      activeSideQuests,
      tongKim: { ...this.state.tongKim },
      loiDai: { ...this.state.loiDai },
      dungeon: { ...this.state.dungeon },
      minimap: {
        mapId: map.id,
        bgImage: map.bgImage,
        width: map.width,
        height: map.height,
        playerX: p.x,
        playerY: p.y,
        playerFacing: p.facing,
        zones: (map.zones ?? []).map((z) => ({
          nameKey: z.nameKey,
          minLevel: z.minLevel,
          maxLevel: z.maxLevel,
          x: z.x,
          y: z.y,
          w: z.w,
          h: z.h,
          isBossZone: z.isBossZone,
        })),
        chests: this.state.chests.filter((c) => !c.opened).map((c) => ({ x: c.x, y: c.y, tier: c.tier })),
        enemies: this.state.enemies.map((e) => ({ x: e.x, y: e.y, tier: e.tier, faction: e.faction })),
        npcs: map.npcs.map((n) => ({ x: n.x, y: n.y, nameKey: n.nameKey })),
        encounter: this.state.encounterNode
          ? { x: this.state.encounterNode.x, y: this.state.encounterNode.y }
          : null,
        autoPathTarget: this.state.autoPath?.active
          ? { x: this.state.autoPath.targetX, y: this.state.autoPath.targetY }
          : null,
      },
    };
  }
}

import { MANUALS } from '../../data/manuals';
import { ENEMY_TEMPLATES, LOI_DAI_TIERS, MAPS } from '../../data/maps';
import { ENCOUNTERS, MERIDIANS, SHOP_ITEMS } from '../../data/progression';
import { SECTS } from '../../data/sects';
import type {
  EnemyEntity,
  EnemyTemplate,
  GameEvent,
  HudSnapshot,
  InputState,
  ManualId,
  MapId,
  MeridianId,
  PlayerState,
  Rarity,
  SectId,
  SkillSlot,
  WorldState,
} from '../types';
import { resolveObstacleCollision, runPlayerAutoCombat, updateEnemyAI } from './ai';
import { applyEnemyHitToPlayer, applyPlayerHitToEnemy, dist, nextUid } from './combat';
import { attemptEnhance, generateEquipment, salvageItems, type EnhanceResult } from './loot';
import {
  advanceQuestProgress,
  claimActiveQuestReward,
  getActiveQuest,
  grantPlayerExp,
  resolveEncounter,
  unlockManual,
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
      derived,
      mapId: map.id,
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
      tongKim: this.makeEmptyTongKim(),
      loiDai: { active: false, tier: 1, finished: false, victory: false },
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

  private createEnemyFromTemplate(
    tpl: EnemyTemplate,
    x: number,
    y: number,
    faction: 'enemy' | 'ally' = 'enemy',
    levelOverride?: number
  ): EnemyEntity {
    const scale = levelOverride ? Math.max(0.75, levelOverride / Math.max(1, tpl.level)) : 1;
    return {
      uid: nextUid('en'),
      templateId: tpl.id,
      nameKey: tpl.nameKey,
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
      hp: Math.round(tpl.hp * scale),
      maxHp: Math.round(tpl.hp * scale),
      atk: Math.round(tpl.atk * scale),
      def: Math.round(tpl.def * scale),
      speed: tpl.speed,
      attackRange: tpl.attackRange,
      posture: 0,
      maxPosture: tpl.maxPosture,
      staggerTimer: 0,
      attackCooldown: 0.7,
      specialCooldown: 2.8,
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
      const x = 140 + Math.random() * (map.width - 280);
      const y = 140 + Math.random() * (map.height - 280);
      if (dist(x, y, this.state.player.x, this.state.player.y) > 280) {
        return resolveObstacleCollision(x, y, 28, map);
      }
    }
    return { x: map.width * 0.65, y: map.height * 0.5 };
  }

  private populateInitialField(): void {
    const map = MAPS[this.state.mapId];
    if (map.mode !== 'field' || map.mobIds.length === 0) return;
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
    this.state.bossMeter = 0;
    this.state.bossActive = false;
    this.state.tongKim = this.makeEmptyTongKim();
    this.state.loiDai = { active: false, tier: 1, finished: false, victory: false };

    if (map.safeZone) {
      p.hp = this.state.derived.maxHp;
      p.mp = this.state.derived.maxMp;
    } else if (map.mode === 'field') {
      this.populateInitialField();
    }
  }

  startTongKim(): void {
    this.switchMap('tong_kim');
    this.state.tongKim.active = true;
    this.state.tongKim.timeRemaining = 180;
    this.state.tongKim.waveTimer = 0.2;
    const p = this.state.player;
    p.hp = this.state.derived.maxHp;
    p.mp = this.state.derived.maxMp;
    this.spawnTongKimWave();
    // Spawn Jin Grand General in east camp
    this.state.enemies.push(
      this.createEnemyFromTemplate(
        ENEMY_TEMPLATES.jin_general,
        1720,
        550,
        'enemy',
        Math.max(15, p.level + 2)
      )
    );
  }

  private spawnTongKimWave(): void {
    const lv = Math.max(10, this.state.player.level);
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
    this.state.loiDai = { active: true, tier: clampedTier, finished: false, victory: false };

    const baseDef = LOI_DAI_TIERS[Math.min(LOI_DAI_TIERS.length - 1, clampedTier - 1)];
    const extraScale = clampedTier > LOI_DAI_TIERS.length ? 1 + (clampedTier - LOI_DAI_TIERS.length) * 0.22 : 1;
    const sectDef = SECTS[baseDef.sect];

    const master: EnemyEntity = {
      uid: nextUid('master'),
      templateId: `loi_dai_${clampedTier}`,
      nameKey: baseDef.nameKey,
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
      radius: 26,
      hp: Math.round(baseDef.hp * extraScale),
      maxHp: Math.round(baseDef.hp * extraScale),
      atk: Math.round(baseDef.atk * extraScale),
      def: Math.round(baseDef.def * extraScale),
      speed: 162,
      attackRange: sectDef.preferredRange > 140 ? 180 : 92,
      posture: 0,
      maxPosture: baseDef.maxPosture,
      staggerTimer: 0,
      attackCooldown: 0.9,
      specialCooldown: 2.4,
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
    const res = attemptEnhance(target, p.silver, p.huyenTinh);
    if (res.attempted) {
      p.silver -= res.silverSpent;
      p.huyenTinh -= res.tinhSpent;
      this.state.derived = computeDerivedStats(p);
      advanceQuestProgress(p, 'enhance', 1);
    }
    return res;
  }

  salvageLowGear(maxRarity: Rarity = 'rare'): { silver: number; tinh: number; count: number } {
    const p = this.state.player;
    const res = salvageItems(p.inventory, maxRarity);
    p.inventory = res.kept;
    p.silver += res.silver;
    p.huyenTinh += res.tinh;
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

  buyShopItem(shopId: 'hp_potion' | 'mp_potion' | 'boss_token'): boolean {
    const p = this.state.player;
    const item = SHOP_ITEMS.find((s) => s.id === shopId);
    if (!item) return false;
    const discount = getAlignmentBranch(p.alignment) === 'righteous' ? 0.85 : 1.0;
    const price = Math.round(item.price * discount);
    if (p.silver < price) return false;
    p.silver -= price;
    if (shopId === 'hp_potion') p.hpPotions += 1;
    else if (shopId === 'mp_potion') p.mpPotions += 1;
    else p.bossTokens += 1;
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

    // Silver drop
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

    // Refine crystal drop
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

    // Equipment drop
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

    // Manual drop from Boss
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

    // Map Boss Meter & Quest tracking
    if (enemy.tier === 'boss') {
      this.state.bossActive = false;
      this.state.bossMeter = 0;
      p.statsTracked.bossKills += 1;
      advanceQuestProgress(p, 'boss', 1, { bossId: enemy.templateId });
    } else if (map.mode === 'field' && !this.state.bossActive) {
      const gain = enemy.tier === 'elite' ? 18 : 6;
      this.state.bossMeter = Math.min(100, this.state.bossMeter + gain);
      if (this.state.bossMeter >= 100) {
        this.summonMapBoss(false, events);
      }
    }

    // Elite death can also count toward break quest if player struggles with timing
    if (enemy.tier === 'elite') {
      advanceQuestProgress(p, 'break', 1);
    }

    // Tong-Kim scoring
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

    // Loi Dai victory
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

    const silver = 220 + Math.round(tk.merit * 1.1);
    const tinh = 2 + Math.floor(tk.merit / 160);
    const chanKhi = 90 + Math.round(tk.merit * 0.35);
    const exp = 260 + Math.round(tk.merit * 1.2);
    const rewardRarity: Rarity = tk.merit >= 600 ? 'legendary' : tk.merit >= 260 ? 'epic' : 'rare';
    const item = generateEquipment(p.level + 1, rewardRarity);

    p.silver += silver;
    p.huyenTinh += tinh;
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
      p.huyenTinh += def.rewardTinh;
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

    // Real-time timers (slow-mo, hit-stop, flash, shake)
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

    // Cooldowns & buffs
    for (const slot of ['basic', 's1', 's2', 'ult'] as SkillSlot[]) {
      p.cooldowns[slot] = Math.max(0, p.cooldowns[slot] - dt);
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

    // Dash charge recharge
    if (p.dashCharges < this.state.derived.maxDashCharges) {
      p.dashRechargeTimer += dt;
      if (p.dashRechargeTimer >= this.state.derived.dashCooldown) {
        p.dashRechargeTimer = 0;
        p.dashCharges += 1;
      }
    } else {
      p.dashRechargeTimer = 0;
    }

    // Passive MP regen & safe zone HP regen
    p.mp = Math.min(this.state.derived.maxMp, p.mp + this.state.derived.mpRegen * dt);
    if (map.safeZone) {
      p.hp = Math.min(this.state.derived.maxHp, p.hp + this.state.derived.maxHp * 0.15 * dt);
    }

    // Dịch Cân Kinh auto cleanse every 12s (restores small HP/shield)
    if (hasManualEquipped(p, 'dich_can')) {
      p.cleanseTimer += dt;
      if (p.cleanseTimer >= 12) {
        p.cleanseTimer = 0;
        p.hp = Math.min(this.state.derived.maxHp, p.hp + Math.round(this.state.derived.maxHp * 0.05));
      }
    }

    // Manual override detection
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
    }

    // Determine movement vector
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

    if (Math.hypot(mx, my) <= 0.05 && p.autoCombat && p.manualOverrideTimer <= 0) {
      const autoMove = runPlayerAutoCombat(this.state, dt, map, events);
      mx = autoMove.moveX;
      my = autoMove.moveY;
    }

    // Handle Dash
    if (input.dashPressed) {
      executePlayerDash(this.state, mx, my, events);
    }

    // Move Player
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      const dashSpeed = 820;
      const next = resolveObstacleCollision(
        p.x + p.dashDirX * dashSpeed * dt,
        p.y + p.dashDirY * dashSpeed * dt,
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
        p.x + nx * this.state.derived.moveSpeed * mag * dt,
        p.y + ny * this.state.derived.moveSpeed * mag * dt,
        20,
        map
      );
      p.x = next.x;
      p.y = next.y;
      p.facing = Math.atan2(ny, nx);
    }

    // Aim angle (prefer nearest enemy if aiming not specified explicitly)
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

    // Player Skills
    if (!map.safeZone) {
      const aim = resolveAimAngle();
      if (input.ultPressed) executePlayerSkill(this.state, 'ult', aim, events);
      if (input.skill2Pressed) executePlayerSkill(this.state, 's2', aim, events);
      if (input.skill1Pressed) executePlayerSkill(this.state, 's1', aim, events);
      if (input.basicHeld) executePlayerSkill(this.state, 'basic', aim, events);
    }

    // Interact with Encounter node
    if (
      input.interactPressed &&
      this.state.encounterNode &&
      dist(p.x, p.y, this.state.encounterNode.x, this.state.encounterNode.y) < 95
    ) {
      this.state.activeEncounterId = this.state.encounterNode.encounterId;
      events.push({ type: 'encounter_open', encounterId: this.state.encounterNode.encounterId });
    }

    // Track reactions & breaks into quests
    const reactionsBefore = p.statsTracked.reactions;
    const breaksBefore = p.statsTracked.breaks;

    // Update Projectiles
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

    // Update Hazard Zones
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

    // Update Enemies & Handle Deaths
    for (let i = this.state.enemies.length - 1; i >= 0; i--) {
      const e = this.state.enemies[i];
      if (e.hp > 0) {
        updateEnemyAI(this.state, e, dt, map, events);
      }
      if (e.hp <= 0) {
        this.handleEnemyDeath(e, events);
        this.state.enemies.splice(i, 1);
      }
    }

    // Advance reaction & break quests from deltas
    const reactionDelta = p.statsTracked.reactions - reactionsBefore;
    if (reactionDelta > 0) advanceQuestProgress(p, 'reaction', reactionDelta);
    const breakDelta = p.statsTracked.breaks - breaksBefore;
    if (breakDelta > 0) advanceQuestProgress(p, 'break', breakDelta);

    // Pickup nearby loot automatically (magnet radius 105px)
    for (let i = this.state.loot.length - 1; i >= 0; i--) {
      const lt = this.state.loot[i];
      lt.age += dt;
      const d = dist(p.x, p.y, lt.x, lt.y);
      if (d < 130 && d > 24) {
        lt.x += ((p.x - lt.x) / d) * 320 * dt;
        lt.y += ((p.y - lt.y) / d) * 320 * dt;
      }
      if (d <= 36) {
        if (lt.kind === 'silver' && lt.amount) {
          p.silver += lt.amount;
          events.push({ type: 'loot_pickup', labelKey: 'hud.silver', amount: lt.amount });
        } else if (lt.kind === 'tinh' && lt.amount) {
          p.huyenTinh += lt.amount;
          events.push({ type: 'loot_pickup', labelKey: 'hud.tinh', amount: lt.amount });
        } else if (lt.kind === 'item' && lt.item) {
          if (p.inventory.length < 40) {
            p.inventory.push(lt.item);
            events.push({ type: 'loot_pickup', labelKey: lt.item.nameKey, rarity: lt.item.rarity });
          } else {
            p.silver += 45;
          }
        } else if (lt.kind === 'manual' && lt.manualId) {
          unlockManual(p, lt.manualId, events);
        }
        this.state.loot.splice(i, 1);
      } else if (lt.age > 45) {
        this.state.loot.splice(i, 1);
      }
    }

    // Field Map Spawning, Encounters & Demonic Bounty Hunter
    if (map.mode === 'field') {
      this.state.mobSpawnTimer -= dt;
      const normalCount = this.state.enemies.filter((e) => e.faction === 'enemy' && e.tier !== 'boss').length;
      if (this.state.mobSpawnTimer <= 0 && normalCount < 9) {
        this.state.mobSpawnTimer = 3.2;
        const spawnElite = map.eliteId && Math.random() < 0.18 && !this.state.enemies.some((e) => e.tier === 'elite');
        const id = spawnElite && map.eliteId ? map.eliteId : map.mobIds[Math.floor(Math.random() * map.mobIds.length)];
        const pos = this.randomFieldPosition(map.id);
        this.state.enemies.push(this.createEnemyFromTemplate(ENEMY_TEMPLATES[id], pos.x, pos.y));
      }

      // Dynamic Jianghu Encounters (Kỳ Ngộ)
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

      // Demonic Alignment Bounty Hunter (Bộ Khoái Truy Nã)
      if (getAlignmentBranch(p.alignment) === 'demonic') {
        this.state.bountyTimer -= dt;
        if (this.state.bountyTimer <= 0 && !this.state.enemies.some((e) => e.tier === 'bounty')) {
          this.state.bountyTimer = 90;
          const pos = this.randomFieldPosition(map.id);
          const bh = this.createEnemyFromTemplate(ENEMY_TEMPLATES.bo_khoai, pos.x, pos.y, 'enemy', Math.max(5, p.level + 1));
          this.state.enemies.push(bh);
          events.push({ type: 'toast', key: 'toast.bountySpawned', tone: 'danger' });
        }
      }
    }

    // Tong-Kim Match Tick
    if (this.state.tongKim.active) {
      const tk = this.state.tongKim;
      tk.timeRemaining = Math.max(0, tk.timeRemaining - dt);
      tk.waveTimer -= dt;
      if (tk.waveTimer <= 0) {
        tk.waveTimer = 14;
        this.spawnTongKimWave();
      }
      // Center Flag (1000, 550) capture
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

    // Player Death Handling
    if (p.hp <= 0) {
      events.push({ type: 'player_death' });
      if (this.state.loiDai.active) {
        p.hp = this.state.derived.maxHp;
        this.finishLoiDai(false, events);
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

    // Smooth Camera Follow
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
      huyenTinh: p.huyenTinh,
      chanKhi: p.chanKhi,
      hpPotions: p.hpPotions,
      mpPotions: p.mpPotions,
      bossTokens: p.bossTokens,
      alignment: p.alignment,
      alignmentBranch: getAlignmentBranch(p.alignment),
      unspentPotential: p.unspentPotential,
      combatPower: d.combatPower,
      mapId: this.state.mapId,
      safeZone: map.safeZone,
      bossMeter: Math.round(this.state.bossMeter),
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
      questTitleKey: q.titleKey,
      questDescKey: q.descKey,
      questProgress: p.questProgress,
      questTarget: q.targetCount,
      questReady: p.questProgress >= q.targetCount,
      tongKim: { ...this.state.tongKim },
      loiDai: { ...this.state.loiDai },
      minimap: {
        width: map.width,
        height: map.height,
        playerX: p.x,
        playerY: p.y,
        enemies: this.state.enemies.map((e) => ({ x: e.x, y: e.y, tier: e.tier, faction: e.faction })),
        npcs: map.npcs.map((n) => ({ x: n.x, y: n.y })),
        encounter: this.state.encounterNode
          ? { x: this.state.encounterNode.x, y: this.state.encounterNode.y }
          : null,
      },
    };
  }
}

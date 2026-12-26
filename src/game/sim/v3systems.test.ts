import { describe, expect, it } from 'vitest';
import { DUNGEON_LIST, DUNGEON_MAP_ORDER, getDungeonDropOdds } from '../../data/dungeons';
import { FIELD_MAP_IDS, MAPS } from '../../data/maps';
import { createInitialPlayer, validateAndMigrateSave } from '../persistence/save';
import type { DungeonDifficulty, GameEvent } from '../types';
import { WorldSimulation } from './engine';
import { generateEquipment } from './loot';

describe('Story v3.0 — Ngũ Hành Huyết Án branching, allies, shards & endings', () => {
  it('spares Lôi Chấn Thiên in Ch.3 and spawns him as an Allied Captain with banter in Tống – Kim', () => {
    const p = createInitialPlayer('Thiếu Hiệp', 'vo_dang');
    const sim = new WorldSimulation(p);
    const events: GameEvent[] = [];

    expect(sim.resolveStoryChoice('ch3_dilemma', 'ch3_spare_loi', events)).toBe(true);
    expect(p.storyFlags).toContain('spared_loi_chan_thien');
    expect(p.loreShards).toContain('shard_kiem_cac');

    const tkEvents: GameEvent[] = [];
    sim.startTongKim(tkEvents);
    const loiAlly = sim.state.enemies.find(
      (e) => e.faction === 'ally' && e.templateId === 'boss_thiet_chuong'
    );
    expect(loiAlly).toBeDefined();
    expect(tkEvents.some((e) => e.type === 'banter' && e.textKey === 'banter.loi_ally.enter')).toBe(true);
  });

  it('locks True Hidden Ending until spared Lei + trusted Qingyi + >=4 Lore Shards, then unlocks it', () => {
    const p = createInitialPlayer('Kiếm Khách', 'nga_mi');
    const sim = new WorldSimulation(p);
    const events: GameEvent[] = [];

    expect(sim.canChooseEndingTieuDao()).toBe(false);
    expect(sim.resolveStoryChoice('ch5_finale', 'ch5_end_tieu_dao', events)).toBe(false);

    sim.resolveStoryChoice('ch1_intro', 'ch1_trust_luc', events);
    sim.resolveStoryChoice('ch3_dilemma', 'ch3_spare_loi', events);
    sim.unlockLoreShard('shard_ba_lang', events);
    sim.unlockLoreShard('shard_thanh_thanh', events);
    sim.unlockLoreShard('shard_truong_bach', events);

    expect(sim.canChooseEndingTieuDao()).toBe(true);
    expect(sim.resolveStoryChoice('ch5_finale', 'ch5_end_tieu_dao', events)).toBe(true);
    expect(p.unlockedEndings).toContain('tieu_dao');
    expect(p.activeEnding).toBe('tieu_dao');
  });

  it('tracks and claims Character Side Quests cleanly', () => {
    const p = createInitialPlayer('Đường Môn Khách', 'duong_mon');
    const sim = new WorldSimulation(p);
    const events: GameEvent[] = [];

    expect(sim.acceptSideQuest('sq_tho_ren')).toBe(true);
    p.silver = 5000;
    p.huyenTinhTiers[0] = 20;
    const weaponId = p.equipment.vu_khi!.id;
    for (let i = 0; i < 4; i++) sim.enhanceItem(weaponId);

    expect(p.sideQuests.sq_tho_ren.progress).toBe(4);
    const beforeTb = p.thongBao;
    expect(sim.claimSideQuest('sq_tho_ren', events)).toBe(true);
    expect(p.sideQuests.sq_tho_ren.completed).toBe(true);
    expect(p.thongBao).toBeGreaterThan(beforeTb);
  });
});

describe('Per-Map Multi-Dungeon System & Rarity Drop-Rate Mechanics', () => {
  it('provides exactly 2 distinct dungeons for every field map with valid 100% drop odds', () => {
    for (const mapId of DUNGEON_MAP_ORDER) {
      const list = DUNGEON_LIST.filter((d) => d.mapId === mapId);
      expect(list.length).toBe(2);
    }

    const diffs: DungeonDifficulty[] = ['normal', 'hard', 'hell'];
    for (const dg of DUNGEON_LIST) {
      for (const diff of diffs) {
        const odds = getDungeonDropOdds(dg.id, diff);
        expect(odds.fine + odds.rare + odds.epic + odds.legendary).toBe(100);
        expect(odds.legendary).toBeGreaterThan(0);
      }
      const normalOdds = getDungeonDropOdds(dg.id, 'normal');
      const hellOdds = getDungeonDropOdds(dg.id, 'hell');
      expect(hellOdds.legendary).toBeGreaterThan(normalOdds.legendary);
    }
  });
});

describe('Currency Economy, Marketplace Auction Tiers & Save v2->v3 Migration', () => {
  it('supports Silver <-> KNB exchange, Thông Bảo exchange, and listing cancellation', () => {
    const p = createInitialPlayer('Thương Nhân', 'cai_bang');
    p.silver = 1000;
    p.knb = 50;
    p.thongBao = 40;
    const sim = new WorldSimulation(p);
    const events: GameEvent[] = [];

    const rate = sim.state.market.exchangeRateSilverPer10Knb;
    expect(sim.exchangeCurrency('silver_to_knb', 1, events)).toBe(true);
    expect(p.silver).toBe(1000 - rate);
    expect(p.knb).toBe(60);

    expect(sim.exchangeThongBao('keys', events)).toBe(true);
    expect(p.thongBao).toBe(25);

    const item = generateEquipment(10, 'epic', 'vu_khi');
    p.inventory.push(item);
    expect(sim.listItemOnMarket(item.id, 'auction', events)).toBe(true);
    expect(sim.state.market.playerListings.length).toBe(1);
    const plId = sim.state.market.playerListings[0].id;
    expect(sim.cancelMarketListing(plId, events)).toBe(true);
    expect(sim.state.market.playerListings.length).toBe(0);
    expect(p.inventory.some((i) => i.id === item.id)).toBe(true);
  });

  it('migrates legacy v2 save data safely to schema v3 without data loss', () => {
    const legacySave = JSON.stringify({
      schemaVersion: 2,
      savedAt: Date.now(),
      locale: 'vi',
      audio: { master: 0.8, bgm: 0.5, sfx: 0.8, muted: false },
      player: {
        name: 'Cựu Hiệp Khách',
        sect: 'thieu_lam',
        level: 22,
        silver: 1234,
        knb: 77,
        dungeonClears: { bach_ho: 3 },
      },
    });
    const res = validateAndMigrateSave(legacySave);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.schemaVersion).toBe(3);
      expect(res.data.player.name).toBe('Cựu Hiệp Khách');
      expect(res.data.player.thongBao).toBe(20);
      expect(res.data.player.dungeonClears.bach_ho).toBe(3);
      expect(res.data.player.dungeonClears.cuu_trong_ma_thap).toBe(0);
      expect(res.data.player.storyFlags).toEqual([]);
      expect(res.data.player.sideQuests.sq_luc_thanh_y.accepted).toBe(false);
    }
  });
});

describe('v4.0 Huge Multi-Zone Maps, Treasure Chests, Minimap Click & Rage Overdrive', () => {
  it('expands all 4 field maps to 3600x2400 with 4 tiered monster zones and spawns chests', () => {
    for (const mapId of FIELD_MAP_IDS) {
      const m = MAPS[mapId];
      expect(m.width).toBe(3600);
      expect(m.height).toBe(2400);
      expect(m.zones?.length).toBe(4);
      expect(m.zones![3].minLevel).toBeGreaterThan(m.zones![0].maxLevel - 1);
    }

    const p = createInitialPlayer('Khám Phá', 'vo_dang');
    const sim = new WorldSimulation(p);
    sim.switchMap('thanh_thanh');
    expect(sim.state.chests.length).toBe(4);
    expect(sim.state.enemies.length).toBeGreaterThanOrEqual(16);
  });

  it('activates Rage Overdrive at 100 rage and supports click-to-move on Minimap', () => {
    const p = createInitialPlayer('Cuồng Long', 'cai_bang');
    const sim = new WorldSimulation(p);
    sim.switchMap('thanh_thanh');

    sim.navigateToWorldPoint(2400, 1600);
    expect(sim.state.autoPath?.active).toBe(true);
    expect(sim.state.autoPath?.targetX).toBe(2400);

    const events: GameEvent[] = [];
    expect(sim.triggerRageOverdrive(events)).toBe(false);
    sim.state.rage = 100;
    expect(sim.triggerRageOverdrive(events)).toBe(true);
    expect(sim.state.rage).toBe(0);
    expect(sim.state.rageActiveTimer).toBe(8);
    expect(events.some((e) => e.type === 'rage_burst')).toBe(true);
  });
});

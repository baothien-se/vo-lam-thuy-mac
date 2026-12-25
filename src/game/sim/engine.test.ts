import { describe, expect, it } from 'vitest';
import { createInitialPlayer } from '../persistence/save';
import type { GameEvent, InputState } from '../types';
import { WorldSimulation } from './engine';

const IDLE_INPUT: InputState = {
  moveX: 0,
  moveY: 0,
  aimAngle: null,
  basicHeld: false,
  skill1Pressed: false,
  skill2Pressed: false,
  ultPressed: false,
  dashPressed: false,
  interactPressed: false,
  clickTarget: null,
};

describe('WorldSimulation — Field Bosses, Auto-Combat, Tống Kim, Lôi Đài & Kỳ Ngộ', () => {
  it('spawns field mobs, fills boss meter to summon Boss Hoàng Kim, and shifts Hoa Son Boss to Phase 2', () => {
    const sim = new WorldSimulation(createInitialPlayer('Hero', 'cai_bang'));
    sim.switchMap('thanh_thanh');
    expect(sim.state.enemies.length).toBeGreaterThanOrEqual(7);

    const events: GameEvent[] = [];
    const summoned = sim.summonMapBoss(true, events);
    expect(summoned).toBe(true);
    expect(sim.state.bossActive).toBe(true);
    expect(sim.state.enemies.some((e) => e.templateId === 'boss_hac_phong')).toBe(true);

    // Check Hoa Son Boss phase 2 transition from hoa -> tho below 50% HP
    sim.switchMap('hoa_son');
    sim.state.player.bossTokens = 2;
    sim.summonMapBoss(true, events);
    const docCo = sim.state.enemies.find((e) => e.templateId === 'boss_doc_co')!;
    expect(docCo.element).toBe('hoa');
    docCo.hp = docCo.maxHp * 0.4;
    sim.step(0.016, IDLE_INPUT);
    expect(docCo.phase).toBe(2);
    expect(docCo.element).toBe('tho');
  });

  it('auto-combat engages enemies, uses HP potion, and respects 1.2s manual override', () => {
    const sim = new WorldSimulation(createInitialPlayer('AutoHero', 'thieu_lam'));
    sim.switchMap('thanh_thanh');
    sim.state.player.autoCombat = true;
    sim.state.player.hp = 100; // < 45% -> should drink potion
    const potsBefore = sim.state.player.hpPotions;

    sim.step(0.016, IDLE_INPUT);
    expect(sim.state.player.hpPotions).toBe(potsBefore - 1);
    expect(sim.state.player.hp).toBeGreaterThan(200);

    // Manual input sets override timer
    sim.step(0.016, { ...IDLE_INPUT, moveX: 1, moveY: 0 });
    expect(sim.state.player.manualOverrideTimer).toBeGreaterThan(1.0);
  });

  it('runs Song-Jin battlefield scoring, finish rewards, and Huashan Arena duel victory', () => {
    const sim = new WorldSimulation(createInitialPlayer('General', 'vo_dang'));
    sim.startTongKim();
    expect(sim.state.tongKim.active).toBe(true);
    expect(sim.state.enemies.some((e) => e.faction === 'ally')).toBe(true);
    expect(sim.state.enemies.some((e) => e.tier === 'tong_kim_general')).toBe(true);

    // Defeat Jin General to complete match with high merit
    const general = sim.state.enemies.find((e) => e.tier === 'tong_kim_general')!;
    general.hp = 0;
    const events = sim.step(0.016, IDLE_INPUT);
    expect(sim.state.tongKim.finished).toBe(true);
    expect(sim.state.tongKim.merit).toBeGreaterThanOrEqual(600);
    expect(sim.state.tongKim.rewards?.silver).toBeGreaterThan(0);
    expect(events.some((e) => e.type === 'mode_finish' && e.mode === 'tong_kim')).toBe(true);

    // Loi Dai duel
    sim.startLoiDai(1);
    const master = sim.state.enemies.find((e) => e.tier === 'loi_dai_master')!;
    master.hp = 0;
    sim.step(0.016, IDLE_INPUT);
    expect(sim.state.loiDai.finished).toBe(true);
    expect(sim.state.loiDai.victory).toBe(true);
    expect(sim.state.player.loiDaiHighestTier).toBe(1);
  });

  it('resolves Kỳ Ngộ alignment choices and unlocks Chính Đạo companion summon', () => {
    const sim = new WorldSimulation(createInitialPlayer('HiepKhach', 'nga_mi'));
    sim.switchMap('thanh_thanh');
    sim.state.player.alignment = 20;
    sim.state.activeEncounterId = 'caravan';
    const events: GameEvent[] = [];

    sim.resolveActiveEncounter(0, events); // +20 Righteous -> 40
    expect(sim.state.player.alignment).toBe(40);
    expect(sim.summonCompanion(events)).toBe(true);
    expect(sim.state.enemies.some((e) => e.templateId === 'dong_hanh' && e.faction === 'ally')).toBe(true);
  });

  it('supports v2.0 Dungeons, Mounts, Deep Forge (Fuse/Gem/Reforge), Marketplace and Quest Auto-Pathing', () => {
    const sim = new WorldSimulation(createInitialPlayer('DaiHiep', 'cai_bang'));
    const events: GameEvent[] = [];

    // Quest Auto-Path switches to Thanh Thanh and sets glowing path
    sim.startQuestAutoPath(events);
    expect(sim.state.mapId).toBe('thanh_thanh');
    expect(sim.state.autoPath?.active).toBe(true);

    // Mount unlock & train
    sim.state.player.silver = 5000;
    sim.state.player.maThao = 10;
    expect(sim.unlockOrSelectMount('bach_long', events)).toBe(true);
    expect(sim.state.player.mounted).toBe(true);
    expect(sim.trainMount('bach_long', events)).toBe(true);
    expect(sim.state.player.mountRanks.bach_long).toBe(2);

    // Deep Forge: fuse Huyền Tinh, socket Gem, reforge Element
    sim.state.player.huyenTinhTiers[0] = 6;
    expect(sim.fuseHuyenTinh(1, events)).toBe(true);
    expect(sim.state.player.huyenTinhTiers[1]).toBe(2);
    const weapon = sim.state.player.equipment.vu_khi!;
    expect(sim.socketGem(weapon.id, 0, 0, events)).toBe(true);
    expect(weapon.sockets[0]).not.toBeNull();
    const prevElem = weapon.element;
    expect(sim.reforgeEquipment(weapon.id, 'element', events)).toBe(true);
    expect(weapon.element).not.toBe(prevElem);

    // Marketplace buy & consign
    const firstListing = sim.state.market.listings.find((l) => l.currency === 'silver')!;
    expect(sim.buyMarketListing(firstListing.id, events)).toBe(true);
    expect(firstListing.sold).toBe(true);

    // 3-Floor Dungeon progression
    expect(sim.startDungeon('bach_ho', 'normal', events)).toBe(true);
    expect(sim.state.dungeon.active).toBe(true);
    expect(sim.state.dungeon.floor).toBe(1);
    for (const e of sim.state.enemies) e.hp = 0;
    sim.step(0.016, IDLE_INPUT);
    expect(sim.state.dungeon.floor).toBe(2);
  });
});

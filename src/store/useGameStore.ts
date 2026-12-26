import { create } from 'zustand';
import { audioManager } from '../audio/audioManager';
import { MAPS } from '../data/maps';
import {
  clearStorageSave,
  createInitialPlayer,
  loadFromStorage,
  saveToStorage,
  serializeSave,
  validateAndMigrateSave,
} from '../game/persistence/save';
import { WorldSimulation } from '../game/sim/engine';
import type {
  ActiveBanter,
  AudioSettings,
  CombatLogEntry,
  DungeonDifficulty,
  DungeonId,
  GainFeedItem,
  GameEvent,
  GemKind,
  HudSnapshot,
  ListingTier,
  Locale,
  LoreShardId,
  ManualId,
  MapId,
  MeridianId,
  MountId,
  NpcRole,
  Rarity,
  SaveData,
  SectId,
  SideQuestId,
} from '../game/types';
import { loadSavedLocale, saveLocale, t } from '../i18n';

export type PanelId =
  | 'inventory'
  | 'character'
  | 'manuals'
  | 'map'
  | 'dungeon'
  | 'mounts'
  | 'market'
  | 'story'
  | 'settings'
  | null;

export interface ToastItem {
  id: number;
  text: string;
  tone: 'info' | 'gold' | 'danger' | 'success';
}

interface GameStoreState {
  screen: 'title' | 'playing';
  locale: Locale;
  audioSettings: AudioSettings;
  savedPreview: SaveData | null;
  sim: WorldSimulation | null;
  hud: HudSnapshot | null;
  activePanel: PanelId;
  activeNpc: NpcRole | null;
  activeEncounterId: string | null;
  activeCutsceneId: string | null;
  activeBanter: ActiveBanter | null;
  zoneBanner: { zoneNameKey: string; minLevel: number; maxLevel: number } | null;
  combatLog: CombatLogEntry[];
  gainFeed: GainFeedItem[];
  modeResult: 'tong_kim' | 'loi_dai' | 'dungeon' | null;
  toasts: ToastItem[];
  version: number;

  setLocale: (locale: Locale) => void;
  updateAudio: (partial: Partial<AudioSettings>) => void;
  uploadCustomBgm: (file: File) => void;
  clearCustomBgm: () => void;
  startNewGame: (name: string, sect: SectId) => void;
  continueSavedGame: () => void;
  syncHud: (events?: GameEvent[]) => void;
  setPanel: (panel: PanelId) => void;
  togglePanel: (panel: Exclude<PanelId, null>) => void;
  openNpc: (role: NpcRole | null) => void;
  openCutscene: (cutsceneId: string) => void;
  closeCutscene: () => void;
  unlockLoreShard: (shardId: LoreShardId) => void;
  chooseStoryOption: (cutsceneId: string, choiceId: string) => boolean;
  acceptSideQuest: (id: SideQuestId) => void;
  claimSideQuest: (id: SideQuestId) => void;
  interactNearby: () => void;
  startQuestAutoPath: () => void;
  navigateMinimap: (worldX: number, worldY: number) => void;
  triggerRageOverdrive: () => void;
  claimOnlineGift: () => void;
  claimDailyCheckin: () => void;
  sendChatMessage: (text: string) => void;
  toggleAutoCombat: () => void;
  toggleMount: () => void;
  unlockOrSelectMount: (id: MountId) => void;
  trainMount: (id: MountId) => void;
  usePotion: (kind: 'hp' | 'mp') => void;
  summonBoss: () => void;
  summonCompanion: () => void;
  travelToMap: (mapId: MapId) => void;
  enterTongKim: () => void;
  enterLoiDai: (tier: number) => void;
  enterDungeon: (id: DungeonId, diff: DungeonDifficulty) => void;
  closeModeResult: (nextTier?: boolean) => void;
  equipItem: (id: string) => void;
  enhanceItem: (id: string) => void;
  fuseHuyenTinh: (tier: 1 | 2 | 3 | 4) => void;
  socketGem: (itemId: string, socketIdx: 0 | 1 | 2, gemIndex: number) => void;
  unsocketGem: (itemId: string, socketIdx: 0 | 1 | 2) => void;
  fuseGems: (kind: GemKind, tier: 1 | 2 | 3 | 4) => void;
  reforgeEquipment: (itemId: string, mode: 'element' | 'stats') => void;
  salvageLow: (maxRarity?: Rarity) => void;
  refreshMarket: (paid: boolean) => void;
  buyMarketListing: (id: string) => void;
  listItemOnMarket: (itemId: string, tier?: ListingTier) => void;
  cancelMarketListing: (listingId: string) => void;
  claimMarketSale: (listingId: string) => void;
  exchangeCurrency: (mode: 'silver_to_knb' | 'knb_to_silver', batches: number) => void;
  exchangeThongBao: (offer: 'keys' | 'gem2' | 'tay_luyen') => void;
  allocatePotential: (stat: 'sucManh' | 'thanPhap' | 'sinhKhi' | 'noiCong' | 'auto') => void;
  upgradeMeridian: (id: MeridianId) => void;
  equipManual: (slot: 0 | 1, id: ManualId | null) => void;
  unlockManualWithChanKhi: (id: ManualId) => void;
  buyShopItem: (id: 'hp_potion' | 'mp_potion' | 'boss_token' | 'dungeon_key' | 'ma_thao' | 'tay_luyen') => void;
  changeSect: (sect: SectId) => void;
  claimQuest: () => void;
  chooseEncounter: (idx: 0 | 1) => void;
  saveNow: (silent?: boolean) => void;
  exportSaveJson: () => string | null;
  importSaveJson: (raw: string) => boolean;
  resetCharacter: () => void;
  pushToast: (text: string, tone?: ToastItem['tone']) => void;
}

let toastSeq = 1;
let banterSeq = 1;
let logSeq = 1;
let gainSeq = 1;

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function resolveThemeForSim(sim: WorldSimulation): void {
  const map = MAPS[sim.state.mapId];
  const hasBoss = sim.state.enemies.some(
    (e) =>
      e.faction === 'enemy' &&
      (e.tier === 'boss' || e.tier === 'tong_kim_general' || e.tier === 'loi_dai_master')
  );
  if (hasBoss || map.mode === 'tong_kim' || map.mode === 'loi_dai' || map.mode === 'dungeon') {
    audioManager.setTheme('battle');
  } else {
    audioManager.setTheme(map.theme);
  }
}

const initialSave = loadFromStorage();
const initialLocale = initialSave?.locale ?? loadSavedLocale();
if (initialSave?.audio) {
  audioManager.setSettings(initialSave.audio);
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  screen: 'title',
  locale: initialLocale,
  audioSettings: audioManager.getSettings(),
  savedPreview: initialSave,
  sim: null,
  hud: null,
  activePanel: null,
  activeNpc: null,
  activeEncounterId: null,
  activeCutsceneId: null,
  activeBanter: null,
  zoneBanner: null,
  combatLog: [],
  gainFeed: [],
  modeResult: null,
  toasts: [],
  version: 0,

  pushToast: (text, tone = 'info') => {
    const id = toastSeq++;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, tone }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) }));
    }, 3200);
  },

  setLocale: (locale) => {
    saveLocale(locale);
    set({ locale });
    const sim = get().sim;
    if (sim) saveToStorage(sim.state.player, get().audioSettings, locale);
  },

  updateAudio: (partial) => {
    audioManager.unlock();
    audioManager.setSettings(partial);
    const updated = audioManager.getSettings();
    set({ audioSettings: updated });
    const sim = get().sim;
    if (sim) saveToStorage(sim.state.player, updated, get().locale);
  },

  uploadCustomBgm: (file) => {
    audioManager.setCustomBgmFile(file);
    set({ audioSettings: audioManager.getSettings() });
  },

  clearCustomBgm: () => {
    audioManager.clearCustomBgm();
    set({ audioSettings: audioManager.getSettings() });
  },

  startNewGame: (name, sect) => {
    audioManager.unlock();
    audioManager.playUiScroll();
    const player = createInitialPlayer(name, sect);
    player.seenCutscenes.push('ch1_intro');
    const sim = new WorldSimulation(player);
    resolveThemeForSim(sim);
    saveToStorage(player, get().audioSettings, get().locale);
    set({
      screen: 'playing',
      sim,
      hud: sim.getHudSnapshot(),
      activePanel: null,
      activeNpc: null,
      activeEncounterId: null,
      activeCutsceneId: 'ch1_intro',
      zoneBanner: null,
      combatLog: [
        {
          id: logSeq++,
          channel: 'system',
          text: t(get().locale, 'hud.combatLogWelcome'),
          tone: 'gold',
          timeLabel: nowTimeStr(),
        },
        {
          id: logSeq++,
          channel: 'world',
          text: t(get().locale, 'vlcm.chat.npc1'),
          tone: 'info',
          timeLabel: nowTimeStr(),
        },
        {
          id: logSeq++,
          channel: 'world',
          text: t(get().locale, 'vlcm.chat.npc2'),
          tone: 'success',
          timeLabel: nowTimeStr(),
        },
      ],
      gainFeed: [],
      modeResult: null,
      savedPreview: loadFromStorage(),
      version: get().version + 1,
    });
    sim.state.paused = true;
  },

  continueSavedGame: () => {
    const saved = get().savedPreview ?? loadFromStorage();
    if (!saved) return;
    audioManager.unlock();
    audioManager.playUiScroll();
    const sim = new WorldSimulation(saved.player);
    resolveThemeForSim(sim);
    set({
      screen: 'playing',
      sim,
      hud: sim.getHudSnapshot(),
      activePanel: null,
      activeNpc: null,
      activeEncounterId: null,
      activeCutsceneId: null,
      zoneBanner: null,
      combatLog: [
        {
          id: logSeq++,
          channel: 'system',
          text: t(get().locale, 'hud.combatLogWelcome'),
          tone: 'gold',
          timeLabel: nowTimeStr(),
        },
        {
          id: logSeq++,
          channel: 'world',
          text: t(get().locale, 'vlcm.chat.npc1'),
          tone: 'info',
          timeLabel: nowTimeStr(),
        },
      ],
      gainFeed: [],
      modeResult: null,
      version: get().version + 1,
    });
  },

  syncHud: (events = []) => {
    const {
      sim,
      locale,
      pushToast,
      activePanel,
      activeNpc,
      activeEncounterId,
      activeCutsceneId,
      modeResult,
    } = get();
    if (!sim) return;

    resolveThemeForSim(sim);

    sim.state.paused =
      activePanel !== null ||
      activeNpc !== null ||
      activeEncounterId !== null ||
      activeCutsceneId !== null ||
      modeResult !== null;

    if (events.length > 0) {
      audioManager.handleGameEvents(events);
      const newLogs: CombatLogEntry[] = [];
      const newGains: GainFeedItem[] = [];
      for (const ev of events) {
        if (ev.type === 'toast') {
          const translatedParams: Record<string, string | number> = {};
          if (ev.params) {
            for (const [k, v] of Object.entries(ev.params)) {
              translatedParams[k] = typeof v === 'string' && v.includes('.') ? t(locale, v) : v;
            }
          }
          const msg = t(locale, ev.key, translatedParams);
          pushToast(msg, ev.tone ?? 'info');
          newLogs.push({ id: logSeq++, channel: 'system', text: msg, tone: ev.tone ?? 'info', timeLabel: nowTimeStr() });
        } else if (ev.type === 'zone_enter') {
          set({
            zoneBanner: {
              zoneNameKey: ev.zoneNameKey,
              minLevel: ev.minLevel,
              maxLevel: ev.maxLevel,
            },
          });
          newLogs.push({
            id: logSeq++,
            channel: 'system',
            text: t(locale, 'hud.zoneEntered', {
              zone: t(locale, ev.zoneNameKey),
              min: ev.minLevel,
              max: ev.maxLevel,
            }),
            tone: 'info',
            timeLabel: nowTimeStr(),
          });
          setTimeout(() => {
            set((s) => (s.zoneBanner?.zoneNameKey === ev.zoneNameKey ? { zoneBanner: null } : {}));
          }, 3200);
        } else if (ev.type === 'loot_pickup') {
          const itemLabel = t(locale, ev.labelKey);
          const text = ev.amount ? `${itemLabel} +${ev.amount}` : `${t(locale, 'vlcm.received')} [${itemLabel}]`;
          newLogs.push({
            id: logSeq++,
            channel: 'loot',
            text,
            tone: ev.rarity === 'legendary' || ev.rarity === 'epic' ? 'gold' : 'success',
            timeLabel: nowTimeStr(),
          });
          newGains.push({
            id: gainSeq++,
            text,
            tone: ev.amount ? 'currency' : 'item',
          });
        } else if (ev.type === 'reaction') {
          newLogs.push({
            id: logSeq++,
            channel: 'combat',
            text: `✦ ${t(locale, `reaction.${ev.reactionId}.name`)}!`,
            tone: 'gold',
            timeLabel: nowTimeStr(),
          });
        } else if (ev.type === 'encounter_open') {
          audioManager.playUiScroll();
          set({ activeEncounterId: ev.encounterId });
        } else if (ev.type === 'cutscene_open') {
          audioManager.playUiScroll();
          set({ activeCutsceneId: ev.cutsceneId });
        } else if (ev.type === 'banter') {
          const bid = banterSeq++;
          set({
            activeBanter: {
              id: bid,
              speakerKey: ev.speakerKey,
              portrait: ev.portrait,
              textKey: ev.textKey,
              tone: ev.tone ?? 'boss',
            },
          });
          newLogs.push({
            id: logSeq++,
            channel: 'world',
            text: `${t(locale, ev.speakerKey)}: "${t(locale, ev.textKey)}"`,
            tone: 'story',
            timeLabel: nowTimeStr(),
          });
          setTimeout(() => {
            set((s) => (s.activeBanter?.id === bid ? { activeBanter: null } : {}));
          }, 5200);
        } else if (ev.type === 'npc_open') {
          audioManager.playUiScroll();
          set({ activeNpc: ev.role, activePanel: null });
        } else if (ev.type === 'panel_open') {
          audioManager.playUiScroll();
          set({ activePanel: ev.panel, activeNpc: null });
        } else if (ev.type === 'mode_finish') {
          set({ modeResult: ev.mode });
          get().saveNow(true);
        } else if (ev.type === 'level_up') {
          const lvMsg = `★ ${t(locale, 'canvas.levelUp')} Lv.${ev.level}!`;
          newLogs.push({
            id: logSeq++,
            channel: 'system',
            text: lvMsg,
            tone: 'gold',
            timeLabel: nowTimeStr(),
          });
          newGains.push({ id: gainSeq++, text: lvMsg, tone: 'exp' });
          get().saveNow(true);
        }
      }
      if (newLogs.length > 0) {
        set((s) => ({ combatLog: [...s.combatLog, ...newLogs].slice(-36) }));
      }
      if (newGains.length > 0) {
        set((s) => ({ gainFeed: [...s.gainFeed, ...newGains].slice(-5) }));
        for (const g of newGains) {
          setTimeout(() => {
            set((s) => ({ gainFeed: s.gainFeed.filter((x) => x.id !== g.id) }));
          }, 4200);
        }
      }
    }

    set({ hud: sim.getHudSnapshot() });
  },

  setPanel: (panel) => {
    audioManager.playUiScroll();
    set({ activePanel: panel, activeNpc: null });
    const sim = get().sim;
    if (sim) {
      sim.state.paused =
        panel !== null ||
        get().activeEncounterId !== null ||
        get().activeCutsceneId !== null ||
        get().modeResult !== null;
    }
  },

  togglePanel: (panel) => {
    const cur = get().activePanel;
    get().setPanel(cur === panel ? null : panel);
  },

  openNpc: (role) => {
    if (role) audioManager.playUiScroll();
    set({ activeNpc: role, activePanel: null });
    const sim = get().sim;
    if (sim) {
      sim.state.paused =
        role !== null ||
        get().activeEncounterId !== null ||
        get().activeCutsceneId !== null ||
        get().modeResult !== null;
    }
  },

  openCutscene: (cutsceneId) => {
    audioManager.playUiScroll();
    set({ activeCutsceneId: cutsceneId, activePanel: null, activeNpc: null });
    const sim = get().sim;
    if (sim) sim.state.paused = true;
  },

  closeCutscene: () => {
    audioManager.playUiClick();
    set({ activeCutsceneId: null });
    const sim = get().sim;
    if (sim) sim.state.paused = false;
  },

  unlockLoreShard: (shardId) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.unlockLoreShard(shardId, events)) {
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  chooseStoryOption: (cutsceneId, choiceId) => {
    const sim = get().sim;
    if (!sim) return false;
    const events: GameEvent[] = [];
    const ok = sim.resolveStoryChoice(cutsceneId, choiceId, events);
    if (ok) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
    return ok;
  },

  acceptSideQuest: (id) => {
    const sim = get().sim;
    if (!sim) return;
    if (sim.acceptSideQuest(id)) {
      audioManager.playUiScroll();
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
  },

  claimSideQuest: (id) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.claimSideQuest(id, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  interactNearby: () => {
    const { sim, hud } = get();
    if (!sim || !hud) return;
    if (hud.nearbyEncounter && sim.state.encounterNode) {
      sim.state.activeEncounterId = sim.state.encounterNode.encounterId;
      audioManager.playUiScroll();
      set({ activeEncounterId: sim.state.encounterNode.encounterId });
      sim.state.paused = true;
      return;
    }
    if (hud.nearbyNpc) {
      get().openNpc(hud.nearbyNpc.role);
    }
  },

  startQuestAutoPath: () => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiClick();
    const events: GameEvent[] = [];
    sim.startQuestAutoPath(events);
    set({ activePanel: null, activeNpc: null });
    get().syncHud(events);
  },

  navigateMinimap: (worldX, worldY) => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiClick();
    sim.navigateToWorldPoint(worldX, worldY);
    set({ hud: sim.getHudSnapshot() });
  },

  triggerRageOverdrive: () => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.triggerRageOverdrive(events)) {
      audioManager.playEnhance(true);
    }
    get().syncHud(events);
  },

  claimOnlineGift: () => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.claimOnlineGift(events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  claimDailyCheckin: () => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.claimDailyCheckin(events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  sendChatMessage: (text) => {
    const clean = text.trim();
    const sim = get().sim;
    if (!clean || !sim) return;
    set((s) => ({
      combatLog: [
        ...s.combatLog,
        {
          id: logSeq++,
          channel: 'world' as const,
          text: `[${sim.state.player.name}]: ${clean}`,
          tone: 'info' as const,
          timeLabel: nowTimeStr(),
        },
      ].slice(-36),
    }));
  },

  toggleAutoCombat: () => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiClick();
    sim.state.player.autoCombat = !sim.state.player.autoCombat;
    set({ hud: sim.getHudSnapshot() });
  },

  toggleMount: () => {
    const sim = get().sim;
    if (!sim) return;
    if (sim.toggleMount() || sim.state.player.activeMount) {
      audioManager.playUiClick();
      set({ hud: sim.getHudSnapshot() });
    }
  },

  unlockOrSelectMount: (id) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.unlockOrSelectMount(id, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  trainMount: (id) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.trainMount(id, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  usePotion: (kind) => {
    const sim = get().sim;
    if (!sim) return;
    if (sim.usePotion(kind)) {
      audioManager.playUiClick();
      set({ hud: sim.getHudSnapshot() });
    }
  },

  summonBoss: () => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    sim.summonMapBoss(true, events);
    get().syncHud(events);
  },

  summonCompanion: () => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    sim.summonCompanion(events);
    get().syncHud(events);
  },

  travelToMap: (mapId) => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiScroll();
    sim.switchMap(mapId);
    resolveThemeForSim(sim);
    set({ activePanel: null, activeNpc: null, modeResult: null, hud: sim.getHudSnapshot(), version: get().version + 1 });
    sim.state.paused = false;
    get().saveNow(true);
  },

  enterTongKim: () => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiScroll();
    const events: GameEvent[] = [];
    sim.startTongKim(events);
    resolveThemeForSim(sim);
    set({ activePanel: null, activeNpc: null, modeResult: null, hud: sim.getHudSnapshot(), version: get().version + 1 });
    sim.state.paused = false;
    get().syncHud(events);
  },

  enterLoiDai: (tier) => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiScroll();
    sim.startLoiDai(tier);
    resolveThemeForSim(sim);
    set({ activePanel: null, activeNpc: null, modeResult: null, hud: sim.getHudSnapshot(), version: get().version + 1 });
    sim.state.paused = false;
  },

  enterDungeon: (id, diff) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.startDungeon(id, diff, events)) {
      audioManager.playUiScroll();
      resolveThemeForSim(sim);
      set({ activePanel: null, activeNpc: null, modeResult: null, hud: sim.getHudSnapshot(), version: get().version + 1 });
      sim.state.paused = false;
    } else {
      get().syncHud(events);
    }
  },

  closeModeResult: (nextTier) => {
    const sim = get().sim;
    if (!sim) return;
    if (nextTier && sim.state.loiDai.victory) {
      get().enterLoiDai(sim.state.loiDai.tier + 1);
      return;
    }
    get().travelToMap('ba_lang');
  },

  equipItem: (id) => {
    const sim = get().sim;
    if (!sim) return;
    if (sim.equipItem(id)) {
      audioManager.playUiClick();
      set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
      get().saveNow(true);
    }
  },

  enhanceItem: (id) => {
    const { sim, locale, pushToast } = get();
    if (!sim) return;
    const res = sim.enhanceItem(id);
    if (!res) return;
    if (!res.attempted) {
      pushToast(
        t(locale, res.reason === 'max' ? 'panel.inventory.maxEnhance' : 'toast.notEnoughResource'),
        'danger'
      );
      return;
    }
    audioManager.playEnhance(res.success);
    if (res.success) {
      pushToast(t(locale, 'toast.enhanceOk', { level: res.newLevel }), 'gold');
    } else {
      pushToast(t(locale, 'toast.enhanceFail', { pity: res.pity, pityMax: res.pityMax }), 'info');
    }
    set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
    get().saveNow(true);
  },

  fuseHuyenTinh: (tier) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.fuseHuyenTinh(tier, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  socketGem: (itemId, socketIdx, gemIndex) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.socketGem(itemId, socketIdx, gemIndex, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  unsocketGem: (itemId, socketIdx) => {
    const sim = get().sim;
    if (!sim) return;
    if (sim.unsocketGem(itemId, socketIdx)) {
      audioManager.playUiClick();
      set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
      get().saveNow(true);
    }
  },

  fuseGems: (kind, tier) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.fuseGems(kind, tier, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  reforgeEquipment: (itemId, mode) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.reforgeEquipment(itemId, mode, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  salvageLow: (maxRarity = 'rare') => {
    const { sim, locale, pushToast } = get();
    if (!sim) return;
    const res = sim.salvageLowGear(maxRarity);
    if (res.count > 0) {
      audioManager.playUiClick();
      pushToast(
        t(locale, 'toast.salvageDone', { count: res.count, silver: res.silver, tinh: res.tinh }),
        'success'
      );
      set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
      get().saveNow(true);
    }
  },

  refreshMarket: (paid) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.refreshMarket(paid, events)) {
      audioManager.playUiScroll();
      set({ version: get().version + 1 });
    }
    get().syncHud(events);
  },

  buyMarketListing: (id) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.buyMarketListing(id, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  listItemOnMarket: (itemId, tier = 'standard') => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.listItemOnMarket(itemId, tier, events)) {
      audioManager.playUiClick();
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  cancelMarketListing: (listingId) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.cancelMarketListing(listingId, events)) {
      audioManager.playUiClick();
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  claimMarketSale: (listingId) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.claimMarketSale(listingId, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  exchangeCurrency: (mode, batches) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.exchangeCurrency(mode, batches, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  exchangeThongBao: (offer) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.exchangeThongBao(offer, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  allocatePotential: (stat) => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiClick();
    sim.allocatePotential(stat);
    set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
    get().saveNow(true);
  },

  upgradeMeridian: (id) => {
    const { sim, locale, pushToast } = get();
    if (!sim) return;
    if (sim.upgradeMeridian(id)) {
      audioManager.playEnhance(true);
      set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
      get().saveNow(true);
    } else {
      pushToast(t(locale, 'toast.notEnoughResource'), 'danger');
    }
  },

  equipManual: (slot, id) => {
    const sim = get().sim;
    if (!sim) return;
    if (sim.equipManual(slot, id)) {
      audioManager.playUiClick();
      set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
      get().saveNow(true);
    }
  },

  unlockManualWithChanKhi: (id) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.unlockManualWithChanKhi(id, events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  buyShopItem: (id) => {
    const { sim, locale, pushToast } = get();
    if (!sim) return;
    if (sim.buyShopItem(id)) {
      audioManager.playUiClick();
      set({ hud: sim.getHudSnapshot(), version: get().version + 1 });
      get().saveNow(true);
    } else {
      pushToast(t(locale, 'toast.notEnoughResource'), 'danger');
    }
  },

  changeSect: (sect) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    sim.changeSect(sect, events);
    audioManager.playEnhance(true);
    set({ version: get().version + 1 });
    get().syncHud(events);
    get().saveNow(true);
  },

  claimQuest: () => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    if (sim.claimQuest(events)) {
      audioManager.playEnhance(true);
      set({ version: get().version + 1 });
      get().saveNow(true);
    }
    get().syncHud(events);
  },

  chooseEncounter: (idx) => {
    const sim = get().sim;
    if (!sim) return;
    const events: GameEvent[] = [];
    sim.resolveActiveEncounter(idx, events);
    audioManager.playUiScroll();
    set({ activeEncounterId: null, version: get().version + 1 });
    sim.state.paused = false;
    get().syncHud(events);
    get().saveNow(true);
  },

  saveNow: (silent = false) => {
    const { sim, audioSettings, locale, pushToast } = get();
    if (!sim) return;
    saveToStorage(sim.state.player, audioSettings, locale);
    if (!silent) {
      audioManager.playUiClick();
      pushToast(t(locale, 'toast.saved'), 'success');
    }
  },

  exportSaveJson: () => {
    const { sim, audioSettings, locale } = get();
    if (!sim) return null;
    return serializeSave(sim.state.player, audioSettings, locale);
  },

  importSaveJson: (raw) => {
    const { locale, pushToast } = get();
    const res = validateAndMigrateSave(raw);
    if (!res.ok) {
      pushToast(t(locale, 'toast.importFail'), 'danger');
      return false;
    }
    const data = res.data;
    saveLocale(data.locale);
    audioManager.setSettings(data.audio);
    saveToStorage(data.player, data.audio, data.locale);
    const sim = new WorldSimulation(data.player);
    resolveThemeForSim(sim);
    set({
      screen: 'playing',
      locale: data.locale,
      audioSettings: data.audio,
      sim,
      hud: sim.getHudSnapshot(),
      activePanel: null,
      activeNpc: null,
      activeEncounterId: null,
      activeCutsceneId: null,
      savedPreview: data,
      version: get().version + 1,
    });
    pushToast(t(data.locale, 'toast.importSuccess'), 'gold');
    return true;
  },

  resetCharacter: () => {
    clearStorageSave();
    set({
      screen: 'title',
      sim: null,
      hud: null,
      savedPreview: null,
      activePanel: null,
      activeNpc: null,
      activeEncounterId: null,
      activeCutsceneId: null,
      zoneBanner: null,
      combatLog: [
        {
          id: logSeq++,
          channel: 'system',
          text: t(get().locale, 'hud.combatLogWelcome'),
          tone: 'gold',
          timeLabel: nowTimeStr(),
        },
        {
          id: logSeq++,
          channel: 'world',
          text: t(get().locale, 'vlcm.chat.npc1'),
          tone: 'info',
          timeLabel: nowTimeStr(),
        },
      ],
      gainFeed: [],
      modeResult: null,
    });
  },
}));

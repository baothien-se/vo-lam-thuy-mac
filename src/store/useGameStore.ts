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
  AudioSettings,
  GameEvent,
  HudSnapshot,
  Locale,
  ManualId,
  MapId,
  MeridianId,
  NpcRole,
  Rarity,
  SaveData,
  SectId,
} from '../game/types';
import { loadSavedLocale, saveLocale, t } from '../i18n';

export type PanelId = 'inventory' | 'character' | 'manuals' | 'map' | 'settings' | null;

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
  modeResult: 'tong_kim' | 'loi_dai' | null;
  toasts: ToastItem[];
  version: number;

  setLocale: (locale: Locale) => void;
  updateAudio: (partial: Partial<AudioSettings>) => void;
  startNewGame: (name: string, sect: SectId) => void;
  continueSavedGame: () => void;
  syncHud: (events?: GameEvent[]) => void;
  setPanel: (panel: PanelId) => void;
  togglePanel: (panel: Exclude<PanelId, null>) => void;
  openNpc: (role: NpcRole | null) => void;
  interactNearby: () => void;
  toggleAutoCombat: () => void;
  usePotion: (kind: 'hp' | 'mp') => void;
  summonBoss: () => void;
  summonCompanion: () => void;
  travelToMap: (mapId: MapId) => void;
  enterTongKim: () => void;
  enterLoiDai: (tier: number) => void;
  closeModeResult: (nextTier?: boolean) => void;
  equipItem: (id: string) => void;
  enhanceItem: (id: string) => void;
  salvageLow: (maxRarity?: Rarity) => void;
  allocatePotential: (stat: 'sucManh' | 'thanPhap' | 'sinhKhi' | 'noiCong' | 'auto') => void;
  upgradeMeridian: (id: MeridianId) => void;
  equipManual: (slot: 0 | 1, id: ManualId | null) => void;
  unlockManualWithChanKhi: (id: ManualId) => void;
  buyShopItem: (id: 'hp_potion' | 'mp_potion' | 'boss_token') => void;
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

function resolveThemeForSim(sim: WorldSimulation): void {
  const map = MAPS[sim.state.mapId];
  const hasBoss = sim.state.enemies.some(
    (e) =>
      e.faction === 'enemy' &&
      (e.tier === 'boss' || e.tier === 'tong_kim_general' || e.tier === 'loi_dai_master')
  );
  if (hasBoss || map.mode === 'tong_kim' || map.mode === 'loi_dai') {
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
    if (sim) {
      saveToStorage(sim.state.player, get().audioSettings, locale);
    }
  },

  updateAudio: (partial) => {
    audioManager.unlock();
    audioManager.setSettings(partial);
    const updated = audioManager.getSettings();
    set({ audioSettings: updated });
    const sim = get().sim;
    if (sim) {
      saveToStorage(sim.state.player, updated, get().locale);
    }
  },

  startNewGame: (name, sect) => {
    audioManager.unlock();
    audioManager.playUiScroll();
    const player = createInitialPlayer(name, sect);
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
      modeResult: null,
      savedPreview: loadFromStorage(),
      version: get().version + 1,
    });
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
      modeResult: null,
      version: get().version + 1,
    });
  },

  syncHud: (events = []) => {
    const { sim, locale, pushToast, activePanel, activeNpc, activeEncounterId, modeResult } = get();
    if (!sim) return;

    resolveThemeForSim(sim);

    // Pause simulation while modal is open
    sim.state.paused =
      activePanel !== null || activeNpc !== null || activeEncounterId !== null || modeResult !== null;

    if (events.length > 0) {
      audioManager.handleGameEvents(events);
      for (const ev of events) {
        if (ev.type === 'toast') {
          const translatedParams: Record<string, string | number> = {};
          if (ev.params) {
            for (const [k, v] of Object.entries(ev.params)) {
              translatedParams[k] = typeof v === 'string' && v.includes('.') ? t(locale, v) : v;
            }
          }
          pushToast(t(locale, ev.key, translatedParams), ev.tone ?? 'info');
        } else if (ev.type === 'encounter_open') {
          audioManager.playUiScroll();
          set({ activeEncounterId: ev.encounterId });
        } else if (ev.type === 'mode_finish') {
          set({ modeResult: ev.mode });
          get().saveNow(true);
        } else if (ev.type === 'level_up') {
          get().saveNow(true);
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
      sim.state.paused = panel !== null || get().activeEncounterId !== null || get().modeResult !== null;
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
      sim.state.paused = role !== null || get().activeEncounterId !== null || get().modeResult !== null;
    }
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

  toggleAutoCombat: () => {
    const sim = get().sim;
    if (!sim) return;
    audioManager.playUiClick();
    sim.state.player.autoCombat = !sim.state.player.autoCombat;
    set({ hud: sim.getHudSnapshot() });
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
    sim.startTongKim();
    resolveThemeForSim(sim);
    set({ activePanel: null, activeNpc: null, modeResult: null, hud: sim.getHudSnapshot(), version: get().version + 1 });
    sim.state.paused = false;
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
      modeResult: null,
    });
  },
}));

import { createEmptyDungeonClears } from '../../data/dungeons';
import { MAPS } from '../../data/maps';
import { MERIDIANS } from '../../data/progression';
import { SECTS } from '../../data/sects';
import type {
  AudioSettings,
  Locale,
  MeridianId,
  MountId,
  PlayerState,
  SaveData,
  SectId,
  SideQuestId,
  SideQuestProgress,
} from '../types';
import { GENERATED_BY_MAP } from '../sim/elements';
import { generateEquipment, generateGem } from '../sim/loot';
import { computeDerivedStats } from '../sim/stats';

export const SAVE_KEY = 'volam_thuymac_save_v1';
export const BACKUP_CORRUPT_KEY = 'volam_thuymac_save_corrupt_backup';
export const SCHEMA_VERSION = 3;

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  master: 0.78,
  bgm: 0.55,
  sfx: 0.85,
  muted: false,
};

export function expForLevel(level: number): number {
  // Steeper Lv 1..60 progression curve so leveling & gearing genuinely feel rewarding
  return Math.round(160 * Math.pow(level, 1.62));
}

export function createInitialPlayer(name: string, sect: SectId): PlayerState {
  const sectDef = SECTS[sect];
  const meridians = {} as Record<MeridianId, number>;
  for (const m of MERIDIANS) meridians[m.id] = 0;

  const starterWeapon = generateEquipment(1, 'fine', 'vu_khi', sectDef.element, () => 0.35);
  starterWeapon.weaponArt = sectDef.defaultWeaponArt;
  const starterRobe = generateEquipment(
    1,
    'common',
    'y_phuc',
    GENERATED_BY_MAP[sectDef.element],
    () => 0.55
  );

  const mountRanks: Record<MountId, number> = {
    bach_long: 1,
    xich_tho: 1,
    o_van: 1,
    ky_lan: 1,
    hoa_phung: 1,
  };

  const sideQuests: Record<SideQuestId, SideQuestProgress> = {
    sq_luc_thanh_y: { accepted: false, progress: 0, completed: false },
    sq_tho_ren: { accepted: false, progress: 0, completed: false },
    sq_to_ngung_suong: { accepted: false, progress: 0, completed: false },
  };

  const player: PlayerState = {
    name: name.trim() || 'Lệnh Hồ Phong',
    sect,
    level: 1,
    exp: 0,
    expToNext: expForLevel(1),
    hp: sectDef.baseHp,
    mp: sectDef.baseMp,
    shield: 0,
    x: MAPS.ba_lang.spawnX,
    y: MAPS.ba_lang.spawnY,
    facing: 0,
    silver: 420,
    knb: 45,
    thongBao: 20,
    huyenTinh: 5,
    huyenTinhTiers: [5, 1, 0, 0, 0],
    tayLuyenDa: 3,
    maThao: 4,
    dungeonKeys: 4,
    dungeonPity: 0,
    chanKhi: 80,
    hpPotions: 6,
    mpPotions: 6,
    bossTokens: 1,
    alignment: 0,
    unspentPotential: 5,
    potential: { sucManh: 0, thanPhap: 0, sinhKhi: 0, noiCong: 0 },
    meridians,
    equipment: {
      vu_khi: starterWeapon,
      y_phuc: starterRobe,
    },
    inventory: [],
    gems: [generateGem(1, 'ruby', () => 0.2), generateGem(1, 'jade', () => 0.2)],
    unlockedMounts: [],
    activeMount: null,
    mounted: false,
    mountRanks,
    unlockedManuals: [],
    equippedManuals: [null, null],
    cooldowns: { basic: 0, s1: 0, s2: 0, ult: 0 },
    dashCharges: 2,
    dashRechargeTimer: 0,
    dashTimer: 0,
    dashDirX: 1,
    dashDirY: 0,
    invulnTimer: 0,
    comboStep: 0,
    comboResetTimer: 0,
    guaranteedCritTimer: 0,
    counterBuffTimer: 0,
    aspdBuffTimer: 0,
    cleanseTimer: 0,
    companionCooldown: 0,
    autoCombat: false,
    manualOverrideTimer: 0,
    currentMap: 'ba_lang',
    questIndex: 0,
    questProgress: 0,
    repeatableQuestCount: 0,
    seenCutscenes: [],
    storyFlags: [],
    lucThanhYBond: 15,
    loreShards: [],
    unlockedEndings: [],
    activeEnding: null,
    sideQuests,
    loiDaiHighestTier: 0,
    tongKimBestMerit: 0,
    dungeonClears: createEmptyDungeonClears(),
    statsTracked: {
      kills: 0,
      reactions: 0,
      breaks: 0,
      perfectDodges: 0,
      bossKills: 0,
      encounters: 0,
    },
  };

  const derived = computeDerivedStats(player);
  player.hp = derived.maxHp;
  player.mp = derived.maxMp;
  return player;
}

export function serializeSave(player: PlayerState, audio: AudioSettings, locale: Locale): string {
  const payload: SaveData = {
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    locale,
    audio,
    player,
  };
  return JSON.stringify(payload);
}

const VALID_SECTS = new Set<SectId>(['thieu_lam', 'duong_mon', 'nga_mi', 'cai_bang', 'vo_dang']);
const VALID_LOCALES = new Set<Locale>(['vi', 'en', 'zh']);

function sanitizeItemSockets(item: NonNullable<PlayerState['equipment']['vu_khi']>) {
  if (!Array.isArray(item.sockets) || item.sockets.length !== 3) {
    item.sockets = [null, null, null];
  }
  return item;
}

export function validateAndMigrateSave(
  raw: string
): { ok: true; data: SaveData } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.player || typeof parsed.player !== 'object') {
      return { ok: false, error: 'Missing player payload' };
    }
    const p = parsed.player as Partial<PlayerState>;
    if (!p.sect || !VALID_SECTS.has(p.sect)) {
      return { ok: false, error: 'Invalid sect' };
    }
    if (typeof p.level !== 'number' || !Number.isFinite(p.level) || p.level < 1) {
      return { ok: false, error: 'Invalid level' };
    }

    const base = createInitialPlayer(typeof p.name === 'string' ? p.name : 'Hiệp Khách', p.sect);
    const tiers: [number, number, number, number, number] =
      Array.isArray(p.huyenTinhTiers) && p.huyenTinhTiers.length === 5
        ? [
            Math.max(0, Math.floor(Number(p.huyenTinhTiers[0] ?? 0))),
            Math.max(0, Math.floor(Number(p.huyenTinhTiers[1] ?? 0))),
            Math.max(0, Math.floor(Number(p.huyenTinhTiers[2] ?? 0))),
            Math.max(0, Math.floor(Number(p.huyenTinhTiers[3] ?? 0))),
            Math.max(0, Math.floor(Number(p.huyenTinhTiers[4] ?? 0))),
          ]
        : [Math.max(0, Math.floor(Number(p.huyenTinh ?? base.huyenTinh))), 1, 0, 0, 0];

    const equipment = p.equipment ?? base.equipment;
    for (const key of Object.keys(equipment) as (keyof typeof equipment)[]) {
      const it = equipment[key];
      if (it) sanitizeItemSockets(it);
    }
    const inventory = Array.isArray(p.inventory)
      ? p.inventory.slice(0, 40).map((it) => sanitizeItemSockets(it))
      : [];

    const mergedPlayer: PlayerState = {
      ...base,
      ...p,
      level: Math.min(60, Math.max(1, Math.floor(p.level))),
      exp: Math.max(0, Number(p.exp ?? 0)),
      expToNext: expForLevel(Math.min(60, Math.max(1, Math.floor(p.level)))),
      silver: Math.max(0, Math.floor(Number(p.silver ?? base.silver))),
      knb: Math.max(0, Math.floor(Number(p.knb ?? base.knb))),
      thongBao: Math.max(0, Math.floor(Number(p.thongBao ?? base.thongBao))),
      huyenTinh: tiers[0],
      huyenTinhTiers: tiers,
      tayLuyenDa: Math.max(0, Math.floor(Number(p.tayLuyenDa ?? base.tayLuyenDa))),
      maThao: Math.max(0, Math.floor(Number(p.maThao ?? base.maThao))),
      dungeonKeys: Math.max(0, Math.floor(Number(p.dungeonKeys ?? base.dungeonKeys))),
      dungeonPity: Math.max(0, Math.min(5, Math.floor(Number(p.dungeonPity ?? 0)))),
      chanKhi: Math.max(0, Math.floor(Number(p.chanKhi ?? base.chanKhi))),
      alignment: Math.max(-100, Math.min(100, Number(p.alignment ?? 0))),
      meridians: { ...base.meridians, ...(p.meridians ?? {}) },
      potential: { ...base.potential, ...(p.potential ?? {}) },
      mountRanks: { ...base.mountRanks, ...(p.mountRanks ?? {}) },
      dungeonClears: { ...createEmptyDungeonClears(), ...(p.dungeonClears ?? {}) },
      equipment,
      inventory,
      gems: Array.isArray(p.gems) ? p.gems : base.gems,
      unlockedMounts: Array.isArray(p.unlockedMounts) ? p.unlockedMounts : base.unlockedMounts,
      seenCutscenes: Array.isArray(p.seenCutscenes) ? p.seenCutscenes : [],
      storyFlags: Array.isArray(p.storyFlags) ? p.storyFlags : [],
      lucThanhYBond: Math.max(0, Math.min(100, Math.floor(Number(p.lucThanhYBond ?? base.lucThanhYBond)))),
      loreShards: Array.isArray(p.loreShards) ? p.loreShards : [],
      unlockedEndings: Array.isArray(p.unlockedEndings) ? p.unlockedEndings : [],
      activeEnding: p.activeEnding ?? null,
      sideQuests: { ...base.sideQuests, ...(p.sideQuests ?? {}) },
      unlockedManuals: Array.isArray(p.unlockedManuals) ? p.unlockedManuals : [],
      equippedManuals:
        Array.isArray(p.equippedManuals) && p.equippedManuals.length === 2
          ? [p.equippedManuals[0] ?? null, p.equippedManuals[1] ?? null]
          : [null, null],
      cooldowns: { basic: 0, s1: 0, s2: 0, ult: 0 },
      statsTracked: { ...base.statsTracked, ...(p.statsTracked ?? {}) },
      currentMap:
        p.currentMap &&
        p.currentMap in MAPS &&
        p.currentMap !== 'tong_kim' &&
        p.currentMap !== 'loi_dai' &&
        p.currentMap !== 'dungeon'
          ? p.currentMap
          : 'ba_lang',
    };

    const derived = computeDerivedStats(mergedPlayer);
    mergedPlayer.hp = Math.min(derived.maxHp, Math.max(1, Number(p.hp ?? derived.maxHp)));
    mergedPlayer.mp = Math.min(derived.maxMp, Math.max(0, Number(p.mp ?? derived.maxMp)));

    const locale: Locale =
      parsed.locale && VALID_LOCALES.has(parsed.locale) ? parsed.locale : 'vi';

    const audio: AudioSettings = {
      master: clamp01(parsed.audio?.master ?? DEFAULT_AUDIO_SETTINGS.master),
      bgm: clamp01(parsed.audio?.bgm ?? DEFAULT_AUDIO_SETTINGS.bgm),
      sfx: clamp01(parsed.audio?.sfx ?? DEFAULT_AUDIO_SETTINGS.sfx),
      muted: Boolean(parsed.audio?.muted ?? false),
    };

    return {
      ok: true,
      data: {
        schemaVersion: SCHEMA_VERSION,
        savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
        locale,
        audio,
        player: mergedPlayer,
      },
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Parse error' };
  }
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0.7;
  return Math.max(0, Math.min(1, v));
}

export function saveToStorage(player: PlayerState, audio: AudioSettings, locale: Locale): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVE_KEY, serializeSave(player, audio, locale));
  } catch {
    // ignore quota errors
  }
}

export function loadFromStorage(): SaveData | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const res = validateAndMigrateSave(raw);
    if (res.ok) return res.data;
    localStorage.setItem(BACKUP_CORRUPT_KEY, raw);
    localStorage.removeItem(SAVE_KEY);
    return null;
  } catch {
    return null;
  }
}

export function clearStorageSave(): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

import { MAPS } from '../../data/maps';
import { MERIDIANS } from '../../data/progression';
import { SECTS } from '../../data/sects';
import type { AudioSettings, Locale, MeridianId, PlayerState, SaveData, SectId } from '../types';
import { GENERATED_BY_MAP } from '../sim/elements';
import { generateEquipment } from '../sim/loot';
import { computeDerivedStats } from '../sim/stats';

export const SAVE_KEY = 'volam_thuymac_save_v1';
export const BACKUP_CORRUPT_KEY = 'volam_thuymac_save_corrupt_backup';
export const SCHEMA_VERSION = 1;

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  master: 0.78,
  bgm: 0.52,
  sfx: 0.85,
  muted: false,
};

export function expForLevel(level: number): number {
  return Math.round(120 * Math.pow(level, 1.48));
}

export function createInitialPlayer(name: string, sect: SectId): PlayerState {
  const sectDef = SECTS[sect];
  const meridians = {} as Record<MeridianId, number>;
  for (const m of MERIDIANS) meridians[m.id] = 0;

  // Give starter weapon (matching sect element) and starter robe (generating sect element so player sees Kích Ẩn right away!)
  const starterWeapon = generateEquipment(1, 'fine', 'vu_khi', sectDef.element, () => 0.35);
  const starterRobe = generateEquipment(
    1,
    'common',
    'y_phuc',
    GENERATED_BY_MAP[sectDef.element],
    () => 0.55
  );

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
    silver: 260,
    huyenTinh: 4,
    chanKhi: 60,
    hpPotions: 5,
    mpPotions: 5,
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
    loiDaiHighestTier: 0,
    tongKimBestMerit: 0,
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
    const mergedPlayer: PlayerState = {
      ...base,
      ...p,
      level: Math.max(1, Math.floor(p.level)),
      exp: Math.max(0, Number(p.exp ?? 0)),
      expToNext: expForLevel(Math.max(1, Math.floor(p.level))),
      silver: Math.max(0, Math.floor(Number(p.silver ?? base.silver))),
      huyenTinh: Math.max(0, Math.floor(Number(p.huyenTinh ?? base.huyenTinh))),
      chanKhi: Math.max(0, Math.floor(Number(p.chanKhi ?? base.chanKhi))),
      alignment: Math.max(-100, Math.min(100, Number(p.alignment ?? 0))),
      meridians: { ...base.meridians, ...(p.meridians ?? {}) },
      potential: { ...base.potential, ...(p.potential ?? {}) },
      equipment: p.equipment ?? base.equipment,
      inventory: Array.isArray(p.inventory) ? p.inventory.slice(0, 40) : [],
      unlockedManuals: Array.isArray(p.unlockedManuals) ? p.unlockedManuals : [],
      equippedManuals:
        Array.isArray(p.equippedManuals) && p.equippedManuals.length === 2
          ? [p.equippedManuals[0] ?? null, p.equippedManuals[1] ?? null]
          : [null, null],
      cooldowns: { basic: 0, s1: 0, s2: 0, ult: 0 },
      statsTracked: { ...base.statsTracked, ...(p.statsTracked ?? {}) },
      currentMap:
        p.currentMap && p.currentMap in MAPS && p.currentMap !== 'tong_kim' && p.currentMap !== 'loi_dai'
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

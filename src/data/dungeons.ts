import type { DungeonDef, DungeonDifficulty, DungeonDropOdds, DungeonId } from '../game/types';

export const DUNGEONS: Record<DungeonId, DungeonDef> = {
  // ===== THANH THÀNH SƠN (2 Dungeons) =====
  truc_lam_me_tran: {
    id: 'truc_lam_me_tran',
    mapId: 'thanh_thanh',
    nameKey: 'dungeon.truc_lam_me_tran.name',
    descKey: 'dungeon.truc_lam_me_tran.desc',
    mechanic: 'poison_mist',
    mechanicNameKey: 'dungeon.mech.poison_mist.name',
    mechanicDescKey: 'dungeon.mech.poison_mist.desc',
    focusTagKey: 'dungeon.focus.gem_mathao',
    dropBias: 'gem_mathao',
    baseOdds: { fine: 26, rare: 46, epic: 23, legendary: 5 },
    minLevel: 5,
    floors: 3,
    timeLimitSec: 195,
    bossTemplateId: 'boss_hac_phong',
    mobTemplateIds: ['doc_xa', 'son_tac'],
    eliteTemplateId: 'hac_phong_elite',
  },
  bach_ho: {
    id: 'bach_ho',
    mapId: 'thanh_thanh',
    nameKey: 'dungeon.bach_ho.name',
    descKey: 'dungeon.bach_ho.desc',
    mechanic: 'treasure_warden',
    mechanicNameKey: 'dungeon.mech.treasure_warden.name',
    mechanicDescKey: 'dungeon.mech.treasure_warden.desc',
    focusTagKey: 'dungeon.focus.tinh_silver',
    dropBias: 'tinh_silver',
    baseOdds: { fine: 20, rare: 46, epic: 26, legendary: 8 },
    minLevel: 8,
    floors: 3,
    timeLimitSec: 210,
    bossTemplateId: 'boss_thiet_chuong',
    mobTemplateIds: ['son_tac', 'thiet_ve'],
    eliteTemplateId: 'hac_phong_elite',
  },

  // ===== KIẾM CÁC THỤC ĐẠO (2 Dungeons) =====
  thiet_chuong_mat_quat: {
    id: 'thiet_chuong_mat_quat',
    mapId: 'kiem_cac',
    nameKey: 'dungeon.thiet_chuong_mat_quat.name',
    descKey: 'dungeon.thiet_chuong_mat_quat.desc',
    mechanic: 'armor_break',
    mechanicNameKey: 'dungeon.mech.armor_break.name',
    mechanicDescKey: 'dungeon.mech.armor_break.desc',
    focusTagKey: 'dungeon.focus.weapon',
    dropBias: 'weapon',
    baseOdds: { fine: 14, rare: 42, epic: 32, legendary: 12 },
    minLevel: 14,
    floors: 3,
    timeLimitSec: 225,
    bossTemplateId: 'boss_thiet_chuong',
    mobTemplateIds: ['thiet_ve', 'dong_nhan'],
    eliteTemplateId: 'kiem_khach_elite',
  },
  co_kiem_trung: {
    id: 'co_kiem_trung',
    mapId: 'kiem_cac',
    nameKey: 'dungeon.co_kiem_trung.name',
    descKey: 'dungeon.co_kiem_trung.desc',
    mechanic: 'sword_rain',
    mechanicNameKey: 'dungeon.mech.sword_rain.name',
    mechanicDescKey: 'dungeon.mech.sword_rain.desc',
    focusTagKey: 'dungeon.focus.tayluyen_manual',
    dropBias: 'tayluyen_manual',
    baseOdds: { fine: 12, rare: 40, epic: 34, legendary: 14 },
    minLevel: 18,
    floors: 3,
    timeLimitSec: 230,
    bossTemplateId: 'boss_doc_co',
    mobTemplateIds: ['dong_nhan', 'thiet_ve'],
    eliteTemplateId: 'kiem_khach_elite',
  },

  // ===== TRƯỜNG BẠCH SƠN (2 Dungeons) =====
  tieu_dao: {
    id: 'tieu_dao',
    mapId: 'truong_bach',
    nameKey: 'dungeon.tieu_dao.name',
    descKey: 'dungeon.tieu_dao.desc',
    mechanic: 'survival_rush',
    mechanicNameKey: 'dungeon.mech.survival_rush.name',
    mechanicDescKey: 'dungeon.mech.survival_rush.desc',
    focusTagKey: 'dungeon.focus.knb_gem',
    dropBias: 'knb_gem',
    baseOdds: { fine: 8, rare: 34, epic: 40, legendary: 18 },
    minLevel: 24,
    floors: 3,
    timeLimitSec: 210,
    bossTemplateId: 'boss_han_bang',
    mobTemplateIds: ['tuyet_lang', 'bang_nu'],
    eliteTemplateId: 'bang_tinh_elite',
  },
  han_bang_dia_cung: {
    id: 'han_bang_dia_cung',
    mapId: 'truong_bach',
    nameKey: 'dungeon.han_bang_dia_cung.name',
    descKey: 'dungeon.han_bang_dia_cung.desc',
    mechanic: 'frost_altar',
    mechanicNameKey: 'dungeon.mech.frost_altar.name',
    mechanicDescKey: 'dungeon.mech.frost_altar.desc',
    focusTagKey: 'dungeon.focus.armor_tinh',
    dropBias: 'armor_tinh',
    baseOdds: { fine: 6, rare: 30, epic: 42, legendary: 22 },
    minLevel: 28,
    floors: 3,
    timeLimitSec: 245,
    bossTemplateId: 'boss_han_bang',
    mobTemplateIds: ['bang_nu', 'tuyet_lang'],
    eliteTemplateId: 'bang_tinh_elite',
  },

  // ===== HOA SƠN TUYỆT ĐỈNH (2 Dungeons) =====
  tang_kiem: {
    id: 'tang_kiem',
    mapId: 'hoa_son',
    nameKey: 'dungeon.tang_kiem.name',
    descKey: 'dungeon.tang_kiem.desc',
    mechanic: 'dual_swordmasters',
    mechanicNameKey: 'dungeon.mech.dual_swordmasters.name',
    mechanicDescKey: 'dungeon.mech.dual_swordmasters.desc',
    focusTagKey: 'dungeon.focus.legendary_weapon',
    dropBias: 'legendary_weapon',
    baseOdds: { fine: 0, rare: 22, epic: 48, legendary: 30 },
    minLevel: 35,
    floors: 3,
    timeLimitSec: 265,
    bossTemplateId: 'boss_doc_co',
    mobTemplateIds: ['hoa_kiem', 'ma_giao'],
    eliteTemplateId: 'kiem_ma_elite',
  },
  cuu_trong_ma_thap: {
    id: 'cuu_trong_ma_thap',
    mapId: 'hoa_son',
    nameKey: 'dungeon.cuu_trong_ma_thap.name',
    descKey: 'dungeon.cuu_trong_ma_thap.desc',
    mechanic: 'elemental_shift',
    mechanicNameKey: 'dungeon.mech.elemental_shift.name',
    mechanicDescKey: 'dungeon.mech.elemental_shift.desc',
    focusTagKey: 'dungeon.focus.mythic_all',
    dropBias: 'mythic_all',
    baseOdds: { fine: 0, rare: 14, epic: 48, legendary: 38 },
    minLevel: 42,
    floors: 3,
    timeLimitSec: 270,
    bossTemplateId: 'boss_doc_co',
    mobTemplateIds: ['ma_giao', 'hoa_kiem'],
    eliteTemplateId: 'kiem_ma_elite',
  },
};

export const DUNGEON_LIST: DungeonDef[] = [
  DUNGEONS.truc_lam_me_tran,
  DUNGEONS.bach_ho,
  DUNGEONS.thiet_chuong_mat_quat,
  DUNGEONS.co_kiem_trung,
  DUNGEONS.tieu_dao,
  DUNGEONS.han_bang_dia_cung,
  DUNGEONS.tang_kiem,
  DUNGEONS.cuu_trong_ma_thap,
];

export const DUNGEON_MAP_ORDER: ('thanh_thanh' | 'kiem_cac' | 'truong_bach' | 'hoa_son')[] = [
  'thanh_thanh',
  'kiem_cac',
  'truong_bach',
  'hoa_son',
];

export const DUNGEON_DIFF_MULT: Record<
  DungeonDifficulty,
  { hp: number; atk: number; reward: number; tinhTier: number; legBonusPct: number; epicBonusPct: number; labelKey: string }
> = {
  normal: { hp: 1.0, atk: 1.0, reward: 1.0, tinhTier: 1, legBonusPct: 0, epicBonusPct: 0, labelKey: 'dungeon.diff.normal' },
  hard: { hp: 1.85, atk: 1.45, reward: 1.9, tinhTier: 2, legBonusPct: 14, epicBonusPct: 8, labelKey: 'dungeon.diff.hard' },
  hell: { hp: 3.2, atk: 2.05, reward: 3.4, tinhTier: 3, legBonusPct: 30, epicBonusPct: 6, labelKey: 'dungeon.diff.hell' },
};

export function getDungeonDropOdds(dungeonId: DungeonId, difficulty: DungeonDifficulty): DungeonDropOdds {
  const base = DUNGEONS[dungeonId].baseOdds;
  const mult = DUNGEON_DIFF_MULT[difficulty];

  const legendary = Math.min(82, base.legendary + mult.legBonusPct);
  const epic = Math.min(100 - legendary, base.epic + mult.epicBonusPct);
  const remaining = Math.max(0, 100 - legendary - epic);
  const fine = difficulty === 'hell' ? 0 : Math.min(remaining, Math.round(base.fine * (difficulty === 'hard' ? 0.45 : 1)));
  const rare = Math.max(0, remaining - fine);

  return { fine, rare, epic, legendary };
}

export function createEmptyDungeonClears(): Record<DungeonId, number> {
  return {
    truc_lam_me_tran: 0,
    bach_ho: 0,
    thiet_chuong_mat_quat: 0,
    co_kiem_trung: 0,
    tieu_dao: 0,
    han_bang_dia_cung: 0,
    tang_kiem: 0,
    cuu_trong_ma_thap: 0,
  };
}

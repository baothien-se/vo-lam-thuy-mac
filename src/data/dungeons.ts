import type { DungeonDef, DungeonDifficulty, DungeonId } from '../game/types';

export const DUNGEONS: Record<DungeonId, DungeonDef> = {
  bach_ho: {
    id: 'bach_ho',
    nameKey: 'dungeon.bach_ho.name',
    descKey: 'dungeon.bach_ho.desc',
    minLevel: 8,
    floors: 3,
    timeLimitSec: 210,
    bossTemplateId: 'boss_thiet_chuong',
    mobTemplateIds: ['son_tac', 'thiet_ve'],
    eliteTemplateId: 'hac_phong_elite',
  },
  tieu_dao: {
    id: 'tieu_dao',
    nameKey: 'dungeon.tieu_dao.name',
    descKey: 'dungeon.tieu_dao.desc',
    minLevel: 18,
    floors: 3,
    timeLimitSec: 240,
    bossTemplateId: 'boss_han_bang',
    mobTemplateIds: ['dong_nhan', 'tuyet_lang', 'bang_nu'],
    eliteTemplateId: 'bang_tinh_elite',
  },
  tang_kiem: {
    id: 'tang_kiem',
    nameKey: 'dungeon.tang_kiem.name',
    descKey: 'dungeon.tang_kiem.desc',
    minLevel: 28,
    floors: 3,
    timeLimitSec: 270,
    bossTemplateId: 'boss_doc_co',
    mobTemplateIds: ['hoa_kiem', 'ma_giao'],
    eliteTemplateId: 'kiem_ma_elite',
  },
};

export const DUNGEON_LIST: DungeonDef[] = [
  DUNGEONS.bach_ho,
  DUNGEONS.tieu_dao,
  DUNGEONS.tang_kiem,
];

export const DUNGEON_DIFF_MULT: Record<
  DungeonDifficulty,
  { hp: number; atk: number; reward: number; tinhTier: number; labelKey: string }
> = {
  normal: { hp: 1.0, atk: 1.0, reward: 1.0, tinhTier: 1, labelKey: 'dungeon.diff.normal' },
  hard: { hp: 1.85, atk: 1.45, reward: 1.9, tinhTier: 2, labelKey: 'dungeon.diff.hard' },
  hell: { hp: 3.2, atk: 2.05, reward: 3.4, tinhTier: 3, labelKey: 'dungeon.diff.hell' },
};

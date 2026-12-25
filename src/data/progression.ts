import type { EncounterDef, MeridianDef, QuestDef, RealmDef } from '../game/types';

export const MERIDIANS: MeridianDef[] = [
  { id: 'bach_hoi', nameKey: 'meridian.bach_hoi.name', descKey: 'meridian.bach_hoi.desc', stat: 'atk', perLevel: 16, maxLevel: 8, baseCost: 50, x: 50, y: 11 },
  { id: 'dan_trung', nameKey: 'meridian.dan_trung.name', descKey: 'meridian.dan_trung.desc', stat: 'maxHp', perLevel: 135, maxLevel: 8, baseCost: 50, x: 50, y: 31 },
  { id: 'khi_hai', nameKey: 'meridian.khi_hai.name', descKey: 'meridian.khi_hai.desc', stat: 'maxMp', perLevel: 26, maxLevel: 8, baseCost: 45, x: 50, y: 49 },
  { id: 'menh_mon', nameKey: 'meridian.menh_mon.name', descKey: 'meridian.menh_mon.desc', stat: 'elemRes', perLevel: 0.035, maxLevel: 8, baseCost: 55, x: 38, y: 44 },
  { id: 'lao_cong', nameKey: 'meridian.lao_cong.name', descKey: 'meridian.lao_cong.desc', stat: 'critRate', perLevel: 0.025, maxLevel: 8, baseCost: 60, x: 20, y: 50 },
  { id: 'hop_coc', nameKey: 'meridian.hop_coc.name', descKey: 'meridian.hop_coc.desc', stat: 'cdReduction', perLevel: 0.025, maxLevel: 8, baseCost: 65, x: 80, y: 50 },
  { id: 'tuc_tam_ly', nameKey: 'meridian.tuc_tam_ly.name', descKey: 'meridian.tuc_tam_ly.desc', stat: 'lifesteal', perLevel: 0.014, maxLevel: 8, baseCost: 70, x: 40, y: 74 },
  { id: 'dung_tuyen', nameKey: 'meridian.dung_tuyen.name', descKey: 'meridian.dung_tuyen.desc', stat: 'moveSpeed', perLevel: 10, maxLevel: 8, baseCost: 50, x: 60, y: 88 },
];

export const REALMS: RealmDef[] = [
  { index: 0, nameKey: 'realm.0', minLevel: 1, atkBonus: 0, hpBonus: 0 },
  { index: 1, nameKey: 'realm.1', minLevel: 12, atkBonus: 26, hpBonus: 240 },
  { index: 2, nameKey: 'realm.2', minLevel: 24, atkBonus: 64, hpBonus: 580 },
  { index: 3, nameKey: 'realm.3', minLevel: 38, atkBonus: 125, hpBonus: 1180 },
  { index: 4, nameKey: 'realm.4', minLevel: 52, atkBonus: 220, hpBonus: 2100 },
];

// 15 Deep Story Quests across 5 Chapters with step-by-step guides & Auto-Pathing targets
export const MAIN_QUESTS: QuestDef[] = [
  { id: 'q1', chapter: 1, titleKey: 'quest.q1.title', descKey: 'quest.q1.desc', guideKey: 'quest.q1.guide', cutsceneId: 'ch1_intro', type: 'kill', targetMap: 'thanh_thanh', targetCount: 10, rewardExp: 240, rewardSilver: 320, rewardTinh: 3, rewardChanKhi: 90, rewardMaThao: 4, rewardManual: 'han_bang', rewardMount: 'bach_long' },
  { id: 'q2', chapter: 1, titleKey: 'quest.q2.title', descKey: 'quest.q2.desc', guideKey: 'quest.q2.guide', type: 'reaction', targetMap: 'thanh_thanh', targetCount: 4, rewardExp: 320, rewardSilver: 380, rewardTinh: 3, rewardChanKhi: 110 },
  { id: 'q3', chapter: 1, titleKey: 'quest.q3.title', descKey: 'quest.q3.desc', guideKey: 'quest.q3.guide', type: 'break', targetMap: 'thanh_thanh', targetCount: 2, rewardExp: 380, rewardSilver: 420, rewardTinh: 4, rewardChanKhi: 120 },
  { id: 'q4', chapter: 2, titleKey: 'quest.q4.title', descKey: 'quest.q4.desc', guideKey: 'quest.q4.guide', type: 'meridian', targetNpc: 'chuong_mon', targetCount: 2, rewardExp: 420, rewardSilver: 460, rewardTinh: 4, rewardChanKhi: 140 },
  { id: 'q5', chapter: 2, titleKey: 'quest.q5.title', descKey: 'quest.q5.desc', guideKey: 'quest.q5.guide', cutsceneId: 'ch2_thanh_thanh', type: 'boss', targetMap: 'thanh_thanh', targetBossId: 'boss_hac_phong', targetCount: 1, rewardExp: 760, rewardSilver: 780, rewardKnb: 30, rewardTinh: 6, rewardChanKhi: 220, rewardMaThao: 6, rewardManual: 'lang_ba' },
  { id: 'q6', chapter: 2, titleKey: 'quest.q6.title', descKey: 'quest.q6.desc', guideKey: 'quest.q6.guide', type: 'enhance', targetNpc: 'tho_ren', targetCount: 3, rewardExp: 650, rewardSilver: 620, rewardTinh: 5, rewardChanKhi: 180 },
  { id: 'q7', chapter: 3, titleKey: 'quest.q7.title', descKey: 'quest.q7.desc', guideKey: 'quest.q7.guide', type: 'gem', targetNpc: 'tho_ren', targetCount: 1, rewardExp: 720, rewardSilver: 700, rewardTinh: 6, rewardChanKhi: 200 },
  { id: 'q8', chapter: 3, titleKey: 'quest.q8.title', descKey: 'quest.q8.desc', guideKey: 'quest.q8.guide', type: 'dungeon', targetMap: 'dungeon', targetCount: 1, rewardExp: 1150, rewardSilver: 1100, rewardKnb: 40, rewardTinh: 7, rewardChanKhi: 280, rewardMaThao: 8 },
  { id: 'q9', chapter: 3, titleKey: 'quest.q9.title', descKey: 'quest.q9.desc', guideKey: 'quest.q9.guide', cutsceneId: 'ch3_kiem_cac', type: 'boss', targetMap: 'kiem_cac', targetBossId: 'boss_thiet_chuong', targetCount: 1, rewardExp: 1550, rewardSilver: 1450, rewardKnb: 50, rewardTinh: 8, rewardChanKhi: 340, rewardManual: 'doc_co' },
  { id: 'q10', chapter: 4, titleKey: 'quest.q10.title', descKey: 'quest.q10.desc', guideKey: 'quest.q10.guide', type: 'market', targetNpc: 'duoc_su', targetCount: 1, rewardExp: 1200, rewardSilver: 1200, rewardKnb: 35, rewardTinh: 6, rewardChanKhi: 260 },
  { id: 'q11', chapter: 4, titleKey: 'quest.q11.title', descKey: 'quest.q11.desc', guideKey: 'quest.q11.guide', type: 'tong_kim', targetMap: 'tong_kim', targetCount: 1, rewardExp: 1850, rewardSilver: 1650, rewardKnb: 55, rewardTinh: 9, rewardChanKhi: 380 },
  { id: 'q12', chapter: 4, titleKey: 'quest.q12.title', descKey: 'quest.q12.desc', guideKey: 'quest.q12.guide', cutsceneId: 'ch4_truong_bach', type: 'boss', targetMap: 'truong_bach', targetBossId: 'boss_han_bang', targetCount: 1, rewardExp: 2650, rewardSilver: 2400, rewardKnb: 70, rewardTinh: 11, rewardChanKhi: 520, rewardMaThao: 12 },
  { id: 'q13', chapter: 5, titleKey: 'quest.q13.title', descKey: 'quest.q13.desc', guideKey: 'quest.q13.guide', type: 'dungeon', targetMap: 'dungeon', targetCount: 2, rewardExp: 3100, rewardSilver: 2800, rewardKnb: 80, rewardTinh: 12, rewardChanKhi: 600 },
  { id: 'q14', chapter: 5, titleKey: 'quest.q14.title', descKey: 'quest.q14.desc', guideKey: 'quest.q14.guide', cutsceneId: 'ch5_hoa_son', type: 'boss', targetMap: 'hoa_son', targetBossId: 'boss_doc_co', targetCount: 1, rewardExp: 4400, rewardSilver: 4200, rewardKnb: 120, rewardTinh: 15, rewardChanKhi: 850, rewardManual: 'cuu_duong' },
  { id: 'q15', chapter: 5, titleKey: 'quest.q15.title', descKey: 'quest.q15.desc', guideKey: 'quest.q15.guide', type: 'loi_dai', targetMap: 'loi_dai', targetCount: 3, rewardExp: 5500, rewardSilver: 5500, rewardKnb: 180, rewardTinh: 18, rewardChanKhi: 1100 },
];

export const REPEATABLE_QUEST: QuestDef = {
  id: 'repeat',
  chapter: 5,
  titleKey: 'quest.repeat.title',
  descKey: 'quest.repeat.desc',
  guideKey: 'quest.repeat.guide',
  type: 'kill',
  targetMap: 'hoa_son',
  targetCount: 20,
  rewardExp: 1100,
  rewardSilver: 950,
  rewardKnb: 20,
  rewardTinh: 6,
  rewardChanKhi: 260,
  rewardMaThao: 5,
};

export const ENCOUNTERS: EncounterDef[] = [
  {
    id: 'beggar',
    titleKey: 'encounter.beggar.title',
    descKey: 'encounter.beggar.desc',
    choices: [
      { labelKey: 'encounter.beggar.c1', hintKey: 'encounter.beggar.c1Hint', alignmentDelta: 18, outcome: 'silver_manual' },
      { labelKey: 'encounter.beggar.c2', hintKey: 'encounter.beggar.c2Hint', alignmentDelta: -20, outcome: 'rob_buff' },
    ],
  },
  {
    id: 'caravan',
    titleKey: 'encounter.caravan.title',
    descKey: 'encounter.caravan.desc',
    choices: [
      { labelKey: 'encounter.caravan.c1', hintKey: 'encounter.caravan.c1Hint', alignmentDelta: 20, outcome: 'defend_loot' },
      { labelKey: 'encounter.caravan.c2', hintKey: 'encounter.caravan.c2Hint', alignmentDelta: -22, outcome: 'loot_silver' },
    ],
  },
  {
    id: 'market',
    titleKey: 'encounter.market.title',
    descKey: 'encounter.market.desc',
    choices: [
      { labelKey: 'encounter.market.c1', hintKey: 'encounter.market.c1Hint', alignmentDelta: 0, outcome: 'black_market' },
      { labelKey: 'encounter.market.c2', hintKey: 'encounter.market.c2Hint', alignmentDelta: -15, outcome: 'loot_silver' },
    ],
  },
  {
    id: 'poisoned',
    titleKey: 'encounter.poisoned.title',
    descKey: 'encounter.poisoned.desc',
    choices: [
      { labelKey: 'encounter.poisoned.c1', hintKey: 'encounter.poisoned.c1Hint', alignmentDelta: 22, outcome: 'heal_chankhi' },
      { labelKey: 'encounter.poisoned.c2', hintKey: 'encounter.poisoned.c2Hint', alignmentDelta: -24, outcome: 'absorb_exp' },
    ],
  },
  {
    id: 'stele',
    titleKey: 'encounter.stele.title',
    descKey: 'encounter.stele.desc',
    choices: [
      { labelKey: 'encounter.stele.c1', hintKey: 'encounter.stele.c1Hint', alignmentDelta: 10, outcome: 'comprehend' },
      { labelKey: 'encounter.stele.c2', hintKey: 'encounter.stele.c2Hint', alignmentDelta: -12, outcome: 'defend_loot' },
    ],
  },
  {
    id: 'duel',
    titleKey: 'encounter.duel.title',
    descKey: 'encounter.duel.desc',
    choices: [
      { labelKey: 'encounter.duel.c1', hintKey: 'encounter.duel.c1Hint', alignmentDelta: 0, outcome: 'duel_elite' },
      { labelKey: 'encounter.duel.c2', hintKey: 'encounter.duel.c2Hint', alignmentDelta: 8, outcome: 'heal_chankhi' },
    ],
  },
];

export interface ShopItemDef {
  id: 'hp_potion' | 'mp_potion' | 'boss_token' | 'dungeon_key' | 'ma_thao' | 'tay_luyen';
  nameKey: string;
  descKey: string;
  price: number;
}

export const SHOP_ITEMS: ShopItemDef[] = [
  { id: 'hp_potion', nameKey: 'shop.hp_potion.name', descKey: 'shop.hp_potion.desc', price: 55 },
  { id: 'mp_potion', nameKey: 'shop.mp_potion.name', descKey: 'shop.mp_potion.desc', price: 50 },
  { id: 'boss_token', nameKey: 'shop.boss_token.name', descKey: 'shop.boss_token.desc', price: 280 },
  { id: 'dungeon_key', nameKey: 'shop.dungeon_key.name', descKey: 'shop.dungeon_key.desc', price: 320 },
  { id: 'ma_thao', nameKey: 'shop.ma_thao.name', descKey: 'shop.ma_thao.desc', price: 140 },
  { id: 'tay_luyen', nameKey: 'shop.tay_luyen.name', descKey: 'shop.tay_luyen.desc', price: 190 },
];

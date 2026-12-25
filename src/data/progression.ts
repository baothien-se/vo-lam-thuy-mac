import type { EncounterDef, MeridianDef, QuestDef, RealmDef } from '../game/types';

export const MERIDIANS: MeridianDef[] = [
  { id: 'bach_hoi', nameKey: 'meridian.bach_hoi.name', descKey: 'meridian.bach_hoi.desc', stat: 'atk', perLevel: 12, maxLevel: 5, baseCost: 45, x: 50, y: 11 },
  { id: 'dan_trung', nameKey: 'meridian.dan_trung.name', descKey: 'meridian.dan_trung.desc', stat: 'maxHp', perLevel: 95, maxLevel: 5, baseCost: 45, x: 50, y: 31 },
  { id: 'khi_hai', nameKey: 'meridian.khi_hai.name', descKey: 'meridian.khi_hai.desc', stat: 'maxMp', perLevel: 22, maxLevel: 5, baseCost: 40, x: 50, y: 49 },
  { id: 'menh_mon', nameKey: 'meridian.menh_mon.name', descKey: 'meridian.menh_mon.desc', stat: 'elemRes', perLevel: 0.04, maxLevel: 5, baseCost: 50, x: 38, y: 44 },
  { id: 'lao_cong', nameKey: 'meridian.lao_cong.name', descKey: 'meridian.lao_cong.desc', stat: 'critRate', perLevel: 0.03, maxLevel: 5, baseCost: 55, x: 20, y: 50 },
  { id: 'hop_coc', nameKey: 'meridian.hop_coc.name', descKey: 'meridian.hop_coc.desc', stat: 'cdReduction', perLevel: 0.03, maxLevel: 5, baseCost: 60, x: 80, y: 50 },
  { id: 'tuc_tam_ly', nameKey: 'meridian.tuc_tam_ly.name', descKey: 'meridian.tuc_tam_ly.desc', stat: 'lifesteal', perLevel: 0.015, maxLevel: 5, baseCost: 65, x: 40, y: 74 },
  { id: 'dung_tuyen', nameKey: 'meridian.dung_tuyen.name', descKey: 'meridian.dung_tuyen.desc', stat: 'moveSpeed', perLevel: 10, maxLevel: 5, baseCost: 45, x: 60, y: 88 },
];

export const REALMS: RealmDef[] = [
  { index: 0, nameKey: 'realm.0', minLevel: 1, atkBonus: 0, hpBonus: 0 },
  { index: 1, nameKey: 'realm.1', minLevel: 10, atkBonus: 18, hpBonus: 160 },
  { index: 2, nameKey: 'realm.2', minLevel: 20, atkBonus: 42, hpBonus: 380 },
  { index: 3, nameKey: 'realm.3', minLevel: 30, atkBonus: 78, hpBonus: 720 },
  { index: 4, nameKey: 'realm.4', minLevel: 40, atkBonus: 130, hpBonus: 1200 },
];

export const MAIN_QUESTS: QuestDef[] = [
  { id: 'q1', titleKey: 'quest.q1.title', descKey: 'quest.q1.desc', type: 'kill', targetMap: 'thanh_thanh', targetCount: 8, rewardExp: 180, rewardSilver: 240, rewardTinh: 2, rewardChanKhi: 80, rewardManual: 'han_bang' },
  { id: 'q2', titleKey: 'quest.q2.title', descKey: 'quest.q2.desc', type: 'reaction', targetCount: 3, rewardExp: 240, rewardSilver: 280, rewardTinh: 3, rewardChanKhi: 100 },
  { id: 'q3', titleKey: 'quest.q3.title', descKey: 'quest.q3.desc', type: 'break', targetCount: 2, rewardExp: 280, rewardSilver: 320, rewardTinh: 3, rewardChanKhi: 110 },
  { id: 'q4', titleKey: 'quest.q4.title', descKey: 'quest.q4.desc', type: 'meridian', targetCount: 2, rewardExp: 320, rewardSilver: 360, rewardTinh: 4, rewardChanKhi: 120 },
  { id: 'q5', titleKey: 'quest.q5.title', descKey: 'quest.q5.desc', type: 'boss', targetBossId: 'boss_hac_phong', targetCount: 1, rewardExp: 520, rewardSilver: 550, rewardTinh: 5, rewardChanKhi: 180, rewardManual: 'lang_ba' },
  { id: 'q6', titleKey: 'quest.q6.title', descKey: 'quest.q6.desc', type: 'hidden_equip', targetCount: 1, rewardExp: 450, rewardSilver: 480, rewardTinh: 5, rewardChanKhi: 160 },
  { id: 'q7', titleKey: 'quest.q7.title', descKey: 'quest.q7.desc', type: 'enhance', targetCount: 2, rewardExp: 520, rewardSilver: 540, rewardTinh: 6, rewardChanKhi: 180 },
  { id: 'q8', titleKey: 'quest.q8.title', descKey: 'quest.q8.desc', type: 'boss', targetBossId: 'boss_thiet_chuong', targetCount: 1, rewardExp: 960, rewardSilver: 920, rewardTinh: 7, rewardChanKhi: 260, rewardManual: 'doc_co' },
  { id: 'q9', titleKey: 'quest.q9.title', descKey: 'quest.q9.desc', type: 'tong_kim', targetCount: 1, rewardExp: 1100, rewardSilver: 1050, rewardTinh: 8, rewardChanKhi: 300 },
  { id: 'q10', titleKey: 'quest.q10.title', descKey: 'quest.q10.desc', type: 'boss', targetBossId: 'boss_han_bang', targetCount: 1, rewardExp: 1650, rewardSilver: 1500, rewardTinh: 10, rewardChanKhi: 420 },
  { id: 'q11', titleKey: 'quest.q11.title', descKey: 'quest.q11.desc', type: 'boss', targetBossId: 'boss_doc_co', targetCount: 1, rewardExp: 2600, rewardSilver: 2400, rewardTinh: 12, rewardChanKhi: 600, rewardManual: 'cuu_duong' },
  { id: 'q12', titleKey: 'quest.q12.title', descKey: 'quest.q12.desc', type: 'loi_dai', targetCount: 3, rewardExp: 3200, rewardSilver: 3000, rewardTinh: 15, rewardChanKhi: 800 },
];

export const REPEATABLE_QUEST: QuestDef = {
  id: 'repeat',
  titleKey: 'quest.repeat.title',
  descKey: 'quest.repeat.desc',
  type: 'kill',
  targetCount: 15,
  rewardExp: 550,
  rewardSilver: 500,
  rewardTinh: 4,
  rewardChanKhi: 160,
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
  id: 'hp_potion' | 'mp_potion' | 'boss_token';
  nameKey: string;
  descKey: string;
  price: number;
}

export const SHOP_ITEMS: ShopItemDef[] = [
  { id: 'hp_potion', nameKey: 'shop.hp_potion.name', descKey: 'shop.hp_potion.desc', price: 45 },
  { id: 'mp_potion', nameKey: 'shop.mp_potion.name', descKey: 'shop.mp_potion.desc', price: 40 },
  { id: 'boss_token', nameKey: 'shop.boss_token.name', descKey: 'shop.boss_token.desc', price: 220 },
];

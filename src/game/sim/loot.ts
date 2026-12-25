import type { Element, EquipSlot, GemItem, GemKind, ItemInstance, ItemStatKey, Rarity, StatLine, WeaponArtId } from '../types';
import { ALL_ELEMENTS, ALL_EQUIP_SLOTS } from './elements';

let itemSeq = 1;

const RARITY_MULT: Record<Rarity, number> = {
  common: 1.0,
  fine: 1.28,
  rare: 1.62,
  epic: 2.08,
  legendary: 2.75,
};

const RARITY_RANK: Record<Rarity, number> = {
  common: 0,
  fine: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
};

const SLOT_PRIMARY_STAT: Record<EquipSlot, ItemStatKey> = {
  vu_khi: 'atk',
  y_phuc: 'maxHp',
  mu: 'def',
  ho_uyen: 'atk',
  hai: 'moveSpeed',
  ngoc_boi: 'maxMp',
};

const SECONDARY_POOL: ItemStatKey[] = [
  'atk',
  'def',
  'maxHp',
  'maxMp',
  'critRate',
  'critDmg',
  'elemRes',
  'lifesteal',
  'cdReduction',
];

const WEAPON_ART_BY_ELEMENT: Record<Element, WeaponArtId> = {
  kim: 'kim_long_truong',
  moc: 'bao_vu_am_khi',
  thuy: 'bang_phach_kiem',
  hoa: 'da_cau_bong',
  tho: 'thai_cuc_kiem',
};

function rollStatValue(stat: ItemStatKey, level: number, mult: number, isHidden: boolean): number {
  const hiddenScale = isHidden ? 0.85 : 1.0;
  const lvScale = 1 + level * 0.16;
  switch (stat) {
    case 'atk':
      return Math.round(11 * lvScale * mult * hiddenScale);
    case 'def':
      return Math.round(8 * lvScale * mult * hiddenScale);
    case 'maxHp':
      return Math.round(85 * lvScale * mult * hiddenScale);
    case 'maxMp':
      return Math.round(22 * lvScale * mult * hiddenScale);
    case 'moveSpeed':
      return Math.round((8 + Math.min(26, level * 0.55)) * Math.sqrt(mult) * hiddenScale);
    case 'critRate':
      return Number((0.025 * mult * hiddenScale).toFixed(3));
    case 'critDmg':
      return Number((0.08 * mult * hiddenScale).toFixed(3));
    case 'elemRes':
      return Number((0.03 * mult * hiddenScale).toFixed(3));
    case 'lifesteal':
      return Number((0.014 * mult * hiddenScale).toFixed(3));
    case 'cdReduction':
      return Number((0.022 * mult * hiddenScale).toFixed(3));
  }
}

export function generateEquipment(
  level: number,
  rarity: Rarity,
  forcedSlot?: EquipSlot,
  forcedElement?: Element,
  rng: () => number = Math.random
): ItemInstance {
  const slot = forcedSlot ?? ALL_EQUIP_SLOTS[Math.floor(rng() * ALL_EQUIP_SLOTS.length)];
  const element = forcedElement ?? ALL_ELEMENTS[Math.floor(rng() * ALL_ELEMENTS.length)];
  const mult = RARITY_MULT[rarity];
  const tierNum = rarity === 'legendary' || rarity === 'epic' ? 3 : rarity === 'rare' ? 2 : 1;
  const primaryStat = SLOT_PRIMARY_STAT[slot];

  const mainStats: StatLine[] = [
    { stat: primaryStat, value: rollStatValue(primaryStat, level, mult, false) },
  ];

  if (rarity === 'rare' || rarity === 'epic' || rarity === 'legendary') {
    const candidates = SECONDARY_POOL.filter((s) => s !== primaryStat);
    const secondStat = candidates[Math.floor(rng() * candidates.length)];
    mainStats.push({ stat: secondStat, value: rollStatValue(secondStat, level, mult * 0.8, false) });
  }

  const hiddenCandidates = SECONDARY_POOL.filter((s) => !mainStats.some((m) => m.stat === s));
  const hiddenStatKey = hiddenCandidates[Math.floor(rng() * hiddenCandidates.length)];
  const hiddenStat: StatLine = {
    stat: hiddenStatKey,
    value: rollStatValue(hiddenStatKey, level, mult * 1.18, true),
  };

  let weaponArt: WeaponArtId | undefined;
  if (slot === 'vu_khi') {
    weaponArt = rarity === 'legendary' && rng() < 0.5 ? 'do_long_dao' : WEAPON_ART_BY_ELEMENT[element];
  }

  return {
    id: `item_${Date.now().toString(36)}_${itemSeq++}_${Math.floor(rng() * 9999)}`,
    nameKey: `item.${slot}.${tierNum}`,
    slot,
    rarity,
    element,
    levelReq: Math.max(1, level),
    enhanceLevel: 0,
    pity: 0,
    weaponArt,
    mainStats,
    hiddenStat,
    sockets: [null, null, null],
  };
}

export function generateGem(tier: 1 | 2 | 3 | 4 | 5 = 1, kind?: GemKind, rng: () => number = Math.random): GemItem {
  const kinds: GemKind[] = ['ruby', 'jade', 'sapphire'];
  return {
    kind: kind ?? kinds[Math.floor(rng() * kinds.length)],
    tier,
  };
}

export interface EnhanceCost {
  silver: number;
  tinh: number;
  tinhTier: 1 | 2 | 3 | 4 | 5;
  baseRate: number;
  pityMax: number;
}

export function getEnhanceCost(currentLevel: number): EnhanceCost {
  const next = currentLevel + 1;
  const silver = Math.round(70 * Math.pow(1.38, currentLevel));
  const tinhTier = (Math.min(5, Math.floor(currentLevel / 3) + 1) as 1 | 2 | 3 | 4 | 5);
  const tinh = Math.max(1, (currentLevel % 3) + 1);
  if (next <= 5) {
    return { silver, tinh, tinhTier, baseRate: 1.0, pityMax: 1 };
  }
  const baseRate = Math.max(0.18, Number((0.88 - (next - 5) * 0.075).toFixed(2)));
  const pityMax = Math.min(6, 2 + Math.floor((next - 5) / 2));
  return { silver, tinh, tinhTier, baseRate, pityMax };
}

export interface EnhanceResult {
  attempted: boolean;
  success: boolean;
  newLevel: number;
  pity: number;
  pityMax: number;
  silverSpent: number;
  tinhSpent: number;
  tinhTier: 1 | 2 | 3 | 4 | 5;
  reason?: 'max' | 'resources';
}

export function attemptEnhance(
  item: ItemInstance,
  silver: number,
  tinhAvailable: number,
  rng: () => number = Math.random
): EnhanceResult {
  if (item.enhanceLevel >= 15) {
    return {
      attempted: false,
      success: false,
      newLevel: item.enhanceLevel,
      pity: item.pity,
      pityMax: 1,
      silverSpent: 0,
      tinhSpent: 0,
      tinhTier: 5,
      reason: 'max',
    };
  }
  const cost = getEnhanceCost(item.enhanceLevel);
  if (silver < cost.silver || tinhAvailable < cost.tinh) {
    return {
      attempted: false,
      success: false,
      newLevel: item.enhanceLevel,
      pity: item.pity,
      pityMax: cost.pityMax,
      silverSpent: 0,
      tinhSpent: 0,
      tinhTier: cost.tinhTier,
      reason: 'resources',
    };
  }

  const guaranteed = item.pity + 1 >= cost.pityMax || cost.baseRate >= 1.0;
  const success = guaranteed || rng() < cost.baseRate;

  if (success) {
    item.enhanceLevel += 1;
    item.pity = 0;
  } else {
    item.pity += 1;
  }

  return {
    attempted: true,
    success,
    newLevel: item.enhanceLevel,
    pity: item.pity,
    pityMax: cost.pityMax,
    silverSpent: cost.silver,
    tinhSpent: cost.tinh,
    tinhTier: cost.tinhTier,
  };
}

export function reforgeItemElement(item: ItemInstance, rng: () => number = Math.random): Element {
  const others = ALL_ELEMENTS.filter((e) => e !== item.element);
  const next = others[Math.floor(rng() * others.length)];
  item.element = next;
  if (item.slot === 'vu_khi' && item.weaponArt !== 'do_long_dao') {
    item.weaponArt = WEAPON_ART_BY_ELEMENT[next];
  }
  return next;
}

export function reforgeItemStats(item: ItemInstance, rng: () => number = Math.random): void {
  const mult = RARITY_MULT[item.rarity] * (0.95 + rng() * 0.25);
  const primary = SLOT_PRIMARY_STAT[item.slot];
  item.mainStats[0] = { stat: primary, value: rollStatValue(primary, item.levelReq, mult, false) };
  if (item.mainStats.length > 1) {
    const cands = SECONDARY_POOL.filter((s) => s !== primary);
    const s2 = cands[Math.floor(rng() * cands.length)];
    item.mainStats[1] = { stat: s2, value: rollStatValue(s2, item.levelReq, mult * 0.85, false) };
  }
  const hcands = SECONDARY_POOL.filter((s) => !item.mainStats.some((m) => m.stat === s));
  const hs = hcands[Math.floor(rng() * hcands.length)];
  item.hiddenStat = { stat: hs, value: rollStatValue(hs, item.levelReq, mult * 1.25, true) };
}

export function salvageItems(
  items: ItemInstance[],
  maxRarity: Rarity = 'rare'
): { kept: ItemInstance[]; silver: number; tinh: number; count: number } {
  const maxRank = RARITY_RANK[maxRarity];
  const kept: ItemInstance[] = [];
  let silver = 0;
  let tinh = 0;
  let count = 0;

  for (const item of items) {
    const rank = RARITY_RANK[item.rarity];
    if (rank <= maxRank) {
      count += 1;
      silver += (rank + 1) * 40 + item.enhanceLevel * 30;
      tinh += Math.max(1, rank + Math.floor(item.enhanceLevel / 2));
    } else {
      kept.push(item);
    }
  }

  return { kept, silver, tinh, count };
}

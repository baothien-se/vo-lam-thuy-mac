import type { Element, EquipSlot, ItemInstance, ItemStatKey, Rarity, StatLine } from '../types';
import { ALL_ELEMENTS, ALL_EQUIP_SLOTS } from './elements';

let itemSeq = 1;

const RARITY_MULT: Record<Rarity, number> = {
  common: 1.0,
  fine: 1.25,
  rare: 1.55,
  epic: 1.95,
  legendary: 2.5,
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

function rollStatValue(stat: ItemStatKey, level: number, mult: number, isHidden: boolean): number {
  const hiddenScale = isHidden ? 0.85 : 1.0;
  const lvScale = 1 + level * 0.14;
  switch (stat) {
    case 'atk':
      return Math.round(10 * lvScale * mult * hiddenScale);
    case 'def':
      return Math.round(7 * lvScale * mult * hiddenScale);
    case 'maxHp':
      return Math.round(75 * lvScale * mult * hiddenScale);
    case 'maxMp':
      return Math.round(20 * lvScale * mult * hiddenScale);
    case 'moveSpeed':
      return Math.round((8 + Math.min(24, level * 0.6)) * Math.sqrt(mult) * hiddenScale);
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
    mainStats.push({ stat: secondStat, value: rollStatValue(secondStat, level, mult * 0.78, false) });
  }

  const hiddenCandidates = SECONDARY_POOL.filter((s) => !mainStats.some((m) => m.stat === s));
  const hiddenStatKey = hiddenCandidates[Math.floor(rng() * hiddenCandidates.length)];
  const hiddenStat: StatLine = {
    stat: hiddenStatKey,
    value: rollStatValue(hiddenStatKey, level, mult * 1.15, true),
  };

  return {
    id: `item_${Date.now().toString(36)}_${itemSeq++}_${Math.floor(rng() * 9999)}`,
    nameKey: `item.${slot}.${tierNum}`,
    slot,
    rarity,
    element,
    levelReq: Math.max(1, level),
    enhanceLevel: 0,
    pity: 0,
    mainStats,
    hiddenStat,
  };
}

export interface EnhanceCost {
  silver: number;
  tinh: number;
  baseRate: number;
  pityMax: number;
}

export function getEnhanceCost(currentLevel: number): EnhanceCost {
  const next = currentLevel + 1;
  const silver = Math.round(60 * Math.pow(1.42, currentLevel));
  const tinh = Math.max(1, Math.ceil(next / 2));
  if (next <= 5) {
    return { silver, tinh, baseRate: 1.0, pityMax: 1 };
  }
  const baseRate = Math.max(0.22, Number((0.88 - (next - 5) * 0.095).toFixed(2)));
  const pityMax = Math.min(5, 2 + Math.floor((next - 5) / 2));
  return { silver, tinh, baseRate, pityMax };
}

export interface EnhanceResult {
  attempted: boolean;
  success: boolean;
  newLevel: number;
  pity: number;
  pityMax: number;
  silverSpent: number;
  tinhSpent: number;
  reason?: 'max' | 'resources';
}

export function attemptEnhance(
  item: ItemInstance,
  silver: number,
  tinh: number,
  rng: () => number = Math.random
): EnhanceResult {
  if (item.enhanceLevel >= 12) {
    return {
      attempted: false,
      success: false,
      newLevel: item.enhanceLevel,
      pity: item.pity,
      pityMax: 1,
      silverSpent: 0,
      tinhSpent: 0,
      reason: 'max',
    };
  }
  const cost = getEnhanceCost(item.enhanceLevel);
  if (silver < cost.silver || tinh < cost.tinh) {
    return {
      attempted: false,
      success: false,
      newLevel: item.enhanceLevel,
      pity: item.pity,
      pityMax: cost.pityMax,
      silverSpent: 0,
      tinhSpent: 0,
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
  };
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
      silver += (rank + 1) * 35 + item.enhanceLevel * 25;
      tinh += Math.max(1, rank + Math.floor(item.enhanceLevel / 2));
    } else {
      kept.push(item);
    }
  }

  return { kept, silver, tinh, count };
}

import { MERIDIANS, REALMS } from '../../data/progression';
import { MOUNTS } from '../../data/mounts';
import { SECTS } from '../../data/sects';
import type {
  AlignmentBranch,
  DerivedStats,
  EquipSlot,
  GemItem,
  ItemStatKey,
  ManualId,
  PlayerState,
  RealmDef,
} from '../types';
import { ALL_EQUIP_SLOTS, isHiddenStatActive } from './elements';

export function getAlignmentBranch(alignment: number): AlignmentBranch {
  if (alignment >= 30) return 'righteous';
  if (alignment <= -30) return 'demonic';
  return 'neutral';
}

export function getRealmForLevel(level: number): RealmDef {
  let current = REALMS[0];
  for (const r of REALMS) {
    if (level >= r.minLevel) current = r;
  }
  return current;
}

export function hasManualEquipped(player: PlayerState, id: ManualId): boolean {
  return player.equippedManuals[0] === id || player.equippedManuals[1] === id;
}

export function getEnhanceMultiplier(enhanceLevel: number): number {
  // Rewarding exponential boost at high enhancement (+1..+15)
  return 1 + enhanceLevel * 0.11 + Math.max(0, enhanceLevel - 9) * 0.05;
}

export function getGemStatBonus(gem: GemItem): { atk: number; maxHp: number; critRate: number; elemRes: number } {
  const scale = Math.pow(1.75, gem.tier - 1);
  if (gem.kind === 'ruby') {
    return { atk: Math.round(14 * scale), maxHp: 0, critRate: 0, elemRes: 0 };
  }
  if (gem.kind === 'jade') {
    return { atk: 0, maxHp: Math.round(120 * scale), critRate: 0, elemRes: 0 };
  }
  return {
    atk: 0,
    maxHp: 0,
    critRate: Number((0.02 * scale).toFixed(3)),
    elemRes: Number((0.025 * scale).toFixed(3)),
  };
}

export function computeDerivedStats(player: PlayerState): DerivedStats {
  const sect = SECTS[player.sect];
  const realm = getRealmForLevel(player.level);
  const lvl = player.level - 1;

  const totals: Record<ItemStatKey, number> = {
    atk: sect.baseAtk + lvl * 6 + realm.atkBonus + player.potential.sucManh * 3.2 + player.potential.noiCong * 1.6,
    def: sect.baseDef + lvl * 3 + player.potential.sinhKhi * 2.2,
    maxHp: sect.baseHp + lvl * 52 + realm.hpBonus + player.potential.sinhKhi * 30,
    maxMp: sect.baseMp + lvl * 10 + player.potential.noiCong * 11,
    critRate: 0.12 + player.potential.thanPhap * 0.008,
    critDmg: 1.55,
    moveSpeed: sect.baseSpeed + player.potential.thanPhap * 1.6,
    lifesteal: 0,
    elemRes: 0.05,
    cdReduction: 0,
  };

  let attackSpeed = 1.0;
  let mpRegen = 6.5 + player.potential.noiCong * 0.45;
  let maxDashCharges = 2;
  let perfectDodgeWindow = 0.28;
  let mountSpeedMult = 1.0;

  const activeHiddenSlots: EquipSlot[] = [];

  // Equipment + Kích Ẩn + Gem Sockets
  for (const slot of ALL_EQUIP_SLOTS) {
    const item = player.equipment[slot];
    if (!item) continue;
    const mult = getEnhanceMultiplier(item.enhanceLevel);
    for (const line of item.mainStats) {
      totals[line.stat] += line.value * mult;
    }
    if (isHiddenStatActive(slot, player.equipment)) {
      activeHiddenSlots.push(slot);
      totals[item.hiddenStat.stat] += item.hiddenStat.value * (1 + item.enhanceLevel * 0.06);
    }
    for (const gem of item.sockets ?? []) {
      if (!gem) continue;
      const g = getGemStatBonus(gem);
      totals.atk += g.atk;
      totals.maxHp += g.maxHp;
      totals.critRate += g.critRate;
      totals.elemRes += g.elemRes;
    }
  }

  // Active Mount stats + rank scaling (1..10)
  if (player.activeMount && MOUNTS[player.activeMount]) {
    const mDef = MOUNTS[player.activeMount];
    const rank = Math.max(1, player.mountRanks?.[player.activeMount] ?? 1);
    const rScale = 1 + (rank - 1) * 0.18;
    totals.atk += mDef.atkBonus * rScale;
    totals.maxHp += mDef.hpBonus * rScale;
    totals.def += mDef.defBonus * rScale;
    totals.critRate += mDef.critBonus * (1 + (rank - 1) * 0.1);
    mountSpeedMult = 1 + mDef.speedBonus + (rank - 1) * 0.025;
  }

  // 8 Meridians
  for (const m of MERIDIANS) {
    const ml = player.meridians[m.id] ?? 0;
    if (ml > 0) {
      totals[m.stat] += m.perLevel * ml;
      if (m.id === 'khi_hai') mpRegen += ml * 1.6;
    }
  }

  // Manuals passives
  if (hasManualEquipped(player, 'dich_can')) {
    totals.maxHp *= 1.2;
    totals.elemRes += 0.15;
  }
  if (hasManualEquipped(player, 'quy_hoa')) {
    totals.moveSpeed *= 1.25;
    attackSpeed *= 1.25;
    totals.maxHp *= 0.9;
  }
  if (hasManualEquipped(player, 'cuu_duong')) {
    totals.critDmg += 0.25;
  }
  if (hasManualEquipped(player, 'lang_ba')) {
    maxDashCharges += 1;
    perfectDodgeWindow += 0.1;
  }

  // Alignment bonuses
  const branch = getAlignmentBranch(player.alignment);
  if (branch === 'demonic') {
    totals.critRate += 0.15;
    totals.lifesteal += 0.06;
  }

  if (player.aspdBuffTimer > 0) {
    attackSpeed *= 1.25;
  }

  totals.critRate = Math.min(0.88, totals.critRate);
  totals.elemRes = Math.min(0.7, totals.elemRes);
  totals.cdReduction = Math.min(0.45, totals.cdReduction);
  totals.lifesteal = Math.min(0.35, totals.lifesteal);

  const dashCooldown = Math.max(1.8, 3.5 * (1 - totals.cdReduction * 0.5));
  const maxHp = Math.round(totals.maxHp);
  const maxMp = Math.round(totals.maxMp);
  const atk = Math.round(totals.atk);
  const def = Math.round(totals.def);
  const baseMoveSpeed = Math.round(totals.moveSpeed);
  const mountedSpeed = Math.round(baseMoveSpeed * mountSpeedMult);

  const combatPower = Math.round(
    atk * 6.5 +
      def * 4.5 +
      maxHp * 0.38 +
      maxMp * 0.9 +
      totals.critRate * 420 +
      (totals.critDmg - 1.5) * 300 +
      totals.elemRes * 320 +
      activeHiddenSlots.length * 105
  );

  return {
    maxHp,
    maxMp,
    atk,
    def,
    critRate: totals.critRate,
    critDmg: totals.critDmg,
    moveSpeed: baseMoveSpeed,
    mountedSpeed,
    attackSpeed,
    lifesteal: totals.lifesteal,
    elemRes: totals.elemRes,
    cdReduction: totals.cdReduction,
    mpRegen,
    dashCooldown,
    maxDashCharges,
    perfectDodgeWindow,
    activeHiddenSlots,
    combatPower,
  };
}

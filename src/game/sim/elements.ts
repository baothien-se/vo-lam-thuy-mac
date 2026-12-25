import type { Element, EquipSlot, ItemInstance, ReactionId } from '../types';

export const ALL_ELEMENTS: readonly Element[] = ['kim', 'moc', 'thuy', 'hoa', 'tho'];

// Tương Khắc: kim -> moc -> tho -> thuy -> hoa -> kim
export const COUNTER_MAP: Record<Element, Element> = {
  kim: 'moc',
  moc: 'tho',
  tho: 'thuy',
  thuy: 'hoa',
  hoa: 'kim',
};

// Tương Sinh: kim -> thuy -> moc -> hoa -> tho -> kim
export const GENERATE_MAP: Record<Element, Element> = {
  kim: 'thuy',
  thuy: 'moc',
  moc: 'hoa',
  hoa: 'tho',
  tho: 'kim',
};

// Reverse Tương Sinh: what element generates `target`
export const GENERATED_BY_MAP: Record<Element, Element> = {
  thuy: 'kim',
  moc: 'thuy',
  hoa: 'moc',
  tho: 'hoa',
  kim: 'tho',
};

// 6-slot Kích Ẩn cyclic chain: slot A is activated by EQUIP_ACTIVATOR_SLOT[A]
export const EQUIP_ACTIVATOR_SLOT: Record<EquipSlot, EquipSlot> = {
  vu_khi: 'y_phuc',
  y_phuc: 'mu',
  mu: 'ho_uyen',
  ho_uyen: 'hai',
  hai: 'ngoc_boi',
  ngoc_boi: 'vu_khi',
};

export const ALL_EQUIP_SLOTS: readonly EquipSlot[] = [
  'vu_khi',
  'y_phuc',
  'mu',
  'ho_uyen',
  'hai',
  'ngoc_boi',
];

export interface ReactionDef {
  id: ReactionId;
  pair: [Element, Element];
  nameKey: string;
  descKey: string;
  color: string;
}

export const REACTIONS: Record<ReactionId, ReactionDef> = {
  doc_hoa: { id: 'doc_hoa', pair: ['moc', 'hoa'], nameKey: 'reaction.doc_hoa.name', descKey: 'reaction.doc_hoa.desc', color: '#f97316' },
  toai_bang: { id: 'toai_bang', pair: ['thuy', 'kim'], nameKey: 'reaction.toai_bang.name', descKey: 'reaction.toai_bang.desc', color: '#38bdf8' },
  thach_bang: { id: 'thach_bang', pair: ['tho', 'thuy'], nameKey: 'reaction.thach_bang.name', descKey: 'reaction.thach_bang.desc', color: '#60a5fa' },
  xich_diem: { id: 'xich_diem', pair: ['hoa', 'kim'], nameKey: 'reaction.xich_diem.name', descKey: 'reaction.xich_diem.desc', color: '#fbbf24' },
  co_doc: { id: 'co_doc', pair: ['moc', 'tho'], nameKey: 'reaction.co_doc.name', descKey: 'reaction.co_doc.desc', color: '#4ade80' },
  trong_kiem: { id: 'trong_kiem', pair: ['kim', 'tho'], nameKey: 'reaction.trong_kiem.name', descKey: 'reaction.trong_kiem.desc', color: '#facc15' },
  doan_moc: { id: 'doan_moc', pair: ['kim', 'moc'], nameKey: 'reaction.doan_moc.name', descKey: 'reaction.doan_moc.desc', color: '#a3e635' },
  han_doc: { id: 'han_doc', pair: ['moc', 'thuy'], nameKey: 'reaction.han_doc.name', descKey: 'reaction.han_doc.desc', color: '#2dd4bf' },
  thuy_hoa: { id: 'thuy_hoa', pair: ['thuy', 'hoa'], nameKey: 'reaction.thuy_hoa.name', descKey: 'reaction.thuy_hoa.desc', color: '#e2e8f0' },
  dung_nham: { id: 'dung_nham', pair: ['hoa', 'tho'], nameKey: 'reaction.dung_nham.name', descKey: 'reaction.dung_nham.desc', color: '#ef4444' },
};

export const REACTION_LIST: ReactionDef[] = Object.values(REACTIONS);

const REACTION_LOOKUP = new Map<string, ReactionDef>();
for (const r of REACTION_LIST) {
  const [a, b] = r.pair;
  REACTION_LOOKUP.set(`${a}:${b}`, r);
  REACTION_LOOKUP.set(`${b}:${a}`, r);
}

export function countersElement(attacker: Element, defender: Element): boolean {
  return COUNTER_MAP[attacker] === defender;
}

export function generatesElement(source: Element, target: Element): boolean {
  return GENERATE_MAP[source] === target;
}

export function getElementCombatModifier(
  attacker: Element,
  defender: Element
): { dmgMult: number; critBonus: number; relation: 'counter' | 'countered' | 'neutral' } {
  if (countersElement(attacker, defender)) {
    return { dmgMult: 1.25, critBonus: 0.1, relation: 'counter' };
  }
  if (countersElement(defender, attacker)) {
    return { dmgMult: 0.82, critBonus: 0, relation: 'countered' };
  }
  return { dmgMult: 1.0, critBonus: 0, relation: 'neutral' };
}

export function isHiddenStatActive(
  slot: EquipSlot,
  equipment: Partial<Record<EquipSlot, ItemInstance>>
): boolean {
  const item = equipment[slot];
  if (!item) return false;
  const activator = equipment[EQUIP_ACTIVATOR_SLOT[slot]];
  if (!activator) return false;
  return generatesElement(activator.element, item.element);
}

export function resolveReaction(a: Element, b: Element): ReactionDef | null {
  if (a === b) return null;
  return REACTION_LOOKUP.get(`${a}:${b}`) ?? null;
}

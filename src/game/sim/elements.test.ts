import { describe, expect, it } from 'vitest';
import {
  ALL_ELEMENTS,
  ALL_EQUIP_SLOTS,
  EQUIP_ACTIVATOR_SLOT,
  GENERATED_BY_MAP,
  countersElement,
  generatesElement,
  getElementCombatModifier,
  isHiddenStatActive,
  resolveReaction,
} from './elements';
import { generateEquipment } from './loot';
import type { Element, EquipSlot, ItemInstance } from '../types';

describe('Five Elements matrix & 10 Ngũ Hành Hóa Kình reactions', () => {
  it('enforces the exact Tương Khắc cycle', () => {
    const cycle: [Element, Element][] = [
      ['kim', 'moc'],
      ['moc', 'tho'],
      ['tho', 'thuy'],
      ['thuy', 'hoa'],
      ['hoa', 'kim'],
    ];
    for (const [a, b] of cycle) {
      expect(countersElement(a, b)).toBe(true);
      expect(countersElement(b, a)).toBe(false);
      expect(getElementCombatModifier(a, b)).toEqual({ dmgMult: 1.25, critBonus: 0.1, relation: 'counter' });
      expect(getElementCombatModifier(b, a)).toEqual({ dmgMult: 0.82, critBonus: 0, relation: 'countered' });
    }
    expect(getElementCombatModifier('kim', 'kim').relation).toBe('neutral');
  });

  it('enforces the exact Tương Sinh cycle and 6-slot Kích Ẩn activation', () => {
    const cycle: [Element, Element][] = [
      ['kim', 'thuy'],
      ['thuy', 'moc'],
      ['moc', 'hoa'],
      ['hoa', 'tho'],
      ['tho', 'kim'],
    ];
    for (const [src, dst] of cycle) {
      expect(generatesElement(src, dst)).toBe(true);
      expect(GENERATED_BY_MAP[dst]).toBe(src);
    }

    for (const slot of ALL_EQUIP_SLOTS) {
      const activatorSlot = EQUIP_ACTIVATOR_SLOT[slot];
      const eq: Partial<Record<EquipSlot, ItemInstance>> = {
        [slot]: generateEquipment(5, 'rare', slot, 'moc'),
        [activatorSlot]: generateEquipment(5, 'rare', activatorSlot, 'thuy'), // thuy generates moc
      };
      expect(isHiddenStatActive(slot, eq)).toBe(true);

      eq[activatorSlot] = generateEquipment(5, 'rare', activatorSlot, 'kim'); // kim does not generate moc
      expect(isHiddenStatActive(slot, eq)).toBe(false);
    }
  });

  it('maps every unordered pair of distinct elements to one of 10 unique symmetric reactions', () => {
    const seen = new Set<string>();
    for (let i = 0; i < ALL_ELEMENTS.length; i++) {
      expect(resolveReaction(ALL_ELEMENTS[i], ALL_ELEMENTS[i])).toBeNull();
      for (let j = i + 1; j < ALL_ELEMENTS.length; j++) {
        const a = ALL_ELEMENTS[i];
        const b = ALL_ELEMENTS[j];
        const r1 = resolveReaction(a, b);
        const r2 = resolveReaction(b, a);
        expect(r1).not.toBeNull();
        expect(r1?.id).toBe(r2?.id);
        seen.add(r1!.id);
      }
    }
    expect(seen.size).toBe(10);
  });
});

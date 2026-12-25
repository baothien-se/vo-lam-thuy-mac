import { describe, expect, it } from 'vitest';
import { attemptEnhance, generateEquipment, getEnhanceCost, salvageItems } from './loot';

describe('Equipment generation, pity enhancement & salvage', () => {
  it('generates legendary gear with 2 main stats and 1 hidden stat', () => {
    const item = generateEquipment(20, 'legendary', 'vu_khi', 'hoa', () => 0.25);
    expect(item.mainStats).toHaveLength(2);
    expect(item.hiddenStat).toBeDefined();
    expect(item.element).toBe('hoa');
  });

  it('guarantees +1..+5 and enforces pity without breaking at +6..+12', () => {
    const item = generateEquipment(10, 'epic', 'vu_khi', 'kim');
    for (let i = 0; i < 5; i++) {
      const res = attemptEnhance(item, 99999, 99, () => 0.99);
      expect(res.success).toBe(true);
    }
    expect(item.enhanceLevel).toBe(5);

    const cost6 = getEnhanceCost(5);
    // Force failure until pity triggers guaranteed success
    for (let f = 0; f < cost6.pityMax - 1; f++) {
      const res = attemptEnhance(item, 99999, 99, () => 0.99);
      expect(res.success).toBe(false);
      expect(item.enhanceLevel).toBe(5);
    }
    const guaranteed = attemptEnhance(item, 99999, 99, () => 0.99);
    expect(guaranteed.success).toBe(true);
    expect(item.enhanceLevel).toBe(6);
    expect(item.pity).toBe(0);
  });

  it('salvages only items at or below maxRarity', () => {
    const bag = [
      generateEquipment(5, 'common'),
      generateEquipment(5, 'rare'),
      generateEquipment(5, 'epic'),
      generateEquipment(5, 'legendary'),
    ];
    const res = salvageItems(bag, 'rare');
    expect(res.count).toBe(2);
    expect(res.kept).toHaveLength(2);
    expect(res.silver).toBeGreaterThan(0);
    expect(res.tinh).toBeGreaterThan(0);
  });
});

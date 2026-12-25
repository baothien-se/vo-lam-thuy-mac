import { describe, expect, it } from 'vitest';
import { createInitialPlayer } from '../persistence/save';
import { computeDerivedStats, getAlignmentBranch, getRealmForLevel } from './stats';

describe('Derived stats, Kích Ẩn, Manuals, Meridians & Alignment', () => {
  it('activates starter Kích Ẩn hidden stat and scales with meridians, manuals, and demonic alignment', () => {
    const p = createInitialPlayer('Tester', 'cai_bang');
    const base = computeDerivedStats(p);
    expect(base.activeHiddenSlots).toContain('vu_khi');
    expect(base.combatPower).toBeGreaterThan(200);

    // Upgrade meridian
    p.meridians.bach_hoi = 3;
    const afterMeridian = computeDerivedStats(p);
    expect(afterMeridian.atk).toBe(base.atk + 36);

    // Equip Dịch Cân Kinh (+20% HP, +15% elemRes)
    p.equippedManuals[0] = 'dich_can';
    const afterManual = computeDerivedStats(p);
    expect(afterManual.maxHp).toBeGreaterThan(base.maxHp * 1.15);
    expect(afterManual.elemRes).toBeCloseTo(base.elemRes + 0.15, 3);

    // Demonic alignment grants +15% crit & +6% lifesteal
    p.alignment = -40;
    expect(getAlignmentBranch(p.alignment)).toBe('demonic');
    const demonic = computeDerivedStats(p);
    expect(demonic.critRate).toBeCloseTo(afterManual.critRate + 0.15, 3);
    expect(demonic.lifesteal).toBeCloseTo(afterManual.lifesteal + 0.06, 3);

    expect(getRealmForLevel(35).index).toBe(3);
  });
});

import { describe, expect, it } from 'vitest';
import { LOCALES, t } from './index';
import { vi } from './locales/vi';
import { en } from './locales/en';
import { zh } from './locales/zh';

describe('i18n dictionaries', () => {
  const viKeys = Object.keys(vi).sort();
  const enKeys = Object.keys(en).sort();
  const zhKeys = Object.keys(zh).sort();

  it('has identical key sets across vi, en, zh', () => {
    expect(enKeys).toEqual(viKeys);
    expect(zhKeys).toEqual(viKeys);
  });

  it('has no empty values and preserves placeholder tokens across all locales', () => {
    const extractParams = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of viKeys) {
      const k = key as keyof typeof vi;
      expect(vi[k].trim().length, `vi.${key} empty`).toBeGreaterThan(0);
      expect(en[k].trim().length, `en.${key} empty`).toBeGreaterThan(0);
      expect(zh[k].trim().length, `zh.${key} empty`).toBeGreaterThan(0);
      expect(extractParams(en[k]), `en.${key} params mismatch`).toEqual(extractParams(vi[k]));
      expect(extractParams(zh[k]), `zh.${key} params mismatch`).toEqual(extractParams(vi[k]));
    }
  });

  it('interpolates parameters accurately across locales', () => {
    expect(t('vi', 'hud.level', { level: 12 })).toContain('12');
    expect(t('en', 'hud.level', { level: 12 })).toContain('12');
    expect(t('zh', 'hud.level', { level: 12 })).toContain('12');
    expect(LOCALES.map((l) => l.id)).toEqual(['vi', 'en', 'zh']);
  });
});

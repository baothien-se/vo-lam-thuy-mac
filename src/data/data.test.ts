import { describe, expect, it } from 'vitest';
import { vi } from '../i18n/locales/vi';
import { SECT_LIST, MANUAL_LIST, MAP_LIST, ENEMY_TEMPLATES, MERIDIANS, REALMS, MAIN_QUESTS, ENCOUNTERS, SHOP_ITEMS } from './index';

describe('game data registry integrity', () => {
  const dictKeys = new Set(Object.keys(vi));

  it('defines 5 distinct-element sects each with 4 skills and interrupt on s2 & ult', () => {
    expect(SECT_LIST).toHaveLength(5);
    expect(new Set(SECT_LIST.map((s) => s.element)).size).toBe(5);
    for (const sect of SECT_LIST) {
      expect(sect.skills.s2.interrupt).toBe(true);
      expect(sect.skills.ult.interrupt).toBe(true);
      expect(dictKeys.has(sect.nameKey)).toBe(true);
      expect(dictKeys.has(sect.roleKey)).toBe(true);
      expect(dictKeys.has(sect.descKey)).toBe(true);
      for (const skill of Object.values(sect.skills)) {
        expect(dictKeys.has(skill.nameKey), `missing ${skill.nameKey}`).toBe(true);
        expect(dictKeys.has(skill.descKey), `missing ${skill.descKey}`).toBe(true);
      }
    }
  });

  it('defines 8 manuals covering all 5 elements and valid i18n keys', () => {
    expect(MANUAL_LIST).toHaveLength(8);
    expect(new Set(MANUAL_LIST.map((m) => m.element)).size).toBe(5);
    for (const m of MANUAL_LIST) {
      expect(dictKeys.has(m.nameKey)).toBe(true);
      expect(dictKeys.has(m.descKey)).toBe(true);
      expect(dictKeys.has(m.sourceKey)).toBe(true);
    }
  });

  it('defines 8 maps, 4 field bosses with 2-phase Hoa Son boss, 8 meridians, 5 realms, 15 quests, 6 encounters', () => {
    expect(MAP_LIST).toHaveLength(8);
    expect(MERIDIANS).toHaveLength(8);
    expect(REALMS).toHaveLength(5);
    expect(MAIN_QUESTS).toHaveLength(15);
    expect(ENCOUNTERS).toHaveLength(6);
    expect(SHOP_ITEMS).toHaveLength(6);
    expect(ENEMY_TEMPLATES.boss_doc_co.element).toBe('hoa');
    expect(ENEMY_TEMPLATES.boss_doc_co.phase2Element).toBe('tho');

    for (const map of MAP_LIST) {
      expect(dictKeys.has(map.nameKey)).toBe(true);
      expect(dictKeys.has(map.descKey)).toBe(true);
      for (const npc of map.npcs) expect(dictKeys.has(npc.nameKey)).toBe(true);
    }
    for (const e of Object.values(ENEMY_TEMPLATES)) {
      expect(dictKeys.has(e.nameKey), `missing ${e.nameKey}`).toBe(true);
    }
    for (const m of MERIDIANS) {
      expect(dictKeys.has(m.nameKey)).toBe(true);
      expect(dictKeys.has(m.descKey)).toBe(true);
    }
    for (const q of MAIN_QUESTS) {
      expect(dictKeys.has(q.titleKey)).toBe(true);
      expect(dictKeys.has(q.descKey)).toBe(true);
    }
    for (const enc of ENCOUNTERS) {
      expect(dictKeys.has(enc.titleKey)).toBe(true);
      expect(dictKeys.has(enc.descKey)).toBe(true);
      for (const c of enc.choices) {
        expect(dictKeys.has(c.labelKey)).toBe(true);
        expect(dictKeys.has(c.hintKey)).toBe(true);
      }
    }
  });
});

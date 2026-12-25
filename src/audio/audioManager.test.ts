import { describe, expect, it } from 'vitest';
import { AudioManager } from './audioManager';

describe('AudioManager', () => {
  it('safely clamps settings, tracks music themes, and degrades cleanly without AudioContext', () => {
    const mgr = new AudioManager({ master: 0.8, bgm: 0.5, sfx: 0.9, muted: false });
    expect(mgr.getSettings().master).toBeCloseTo(0.8, 2);

    mgr.setSettings({ master: 1.5, bgm: -0.2, muted: true });
    expect(mgr.getSettings().master).toBe(1);
    expect(mgr.getSettings().bgm).toBe(0);
    expect(mgr.getSettings().muted).toBe(true);

    mgr.setTheme('battle');
    expect(mgr.getTheme()).toBe('battle');

    expect(() => {
      mgr.unlock();
      mgr.playUiClick();
      mgr.playAudioPreview();
      mgr.handleGameEvents([
        { type: 'perfect_dodge', x: 0, y: 0 },
        { type: 'break', x: 0, y: 0, staggered: true },
        { type: 'boss_spawn', nameKey: 'enemy.boss_doc_co', x: 0, y: 0 },
      ]);
    }).not.toThrow();
  });
});

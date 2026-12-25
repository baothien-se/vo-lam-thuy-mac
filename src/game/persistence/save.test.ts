import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIO_SETTINGS,
  createInitialPlayer,
  serializeSave,
  validateAndMigrateSave,
} from './save';

describe('Save serialization, validation and recovery', () => {
  it('round-trips a player save with audio and locale cleanly', () => {
    const player = createInitialPlayer('Độc Cô Cầu Bại', 'vo_dang');
    player.level = 14;
    player.silver = 1888;
    player.alignment = 42;
    const raw = serializeSave(player, { ...DEFAULT_AUDIO_SETTINGS, bgm: 0.35 }, 'en');
    const res = validateAndMigrateSave(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.locale).toBe('en');
      expect(res.data.audio.bgm).toBeCloseTo(0.35, 2);
      expect(res.data.player.name).toBe('Độc Cô Cầu Bại');
      expect(res.data.player.level).toBe(14);
      expect(res.data.player.alignment).toBe(42);
    }
  });

  it('rejects malformed JSON and invalid sect safely without throwing', () => {
    expect(validateAndMigrateSave('{not valid json').ok).toBe(false);
    expect(validateAndMigrateSave(JSON.stringify({ player: { sect: 'unknown', level: 1 } })).ok).toBe(false);
  });
});

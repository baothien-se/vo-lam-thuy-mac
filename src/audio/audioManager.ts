import { DEFAULT_AUDIO_SETTINGS } from '../game/persistence/save';
import type { AudioSettings, GameEvent, MusicTheme } from '../game/types';
import { createWuxiaReverbBuffer } from './instruments';
import { WuxiaMusicEngine } from './musicEngine';
import { WuxiaSfxEngine } from './sfxEngine';

const AUDIO_STORAGE_KEY = 'volam_thuymac_audio_v1';

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0.7;
  return Math.max(0, Math.min(1, v));
}

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private settings: AudioSettings;
  private music = new WuxiaMusicEngine();
  private sfx = new WuxiaSfxEngine();
  private initialized = false;
  private lastHitSfxTime = 0;

  constructor(initial?: Partial<AudioSettings>) {
    this.settings = {
      ...DEFAULT_AUDIO_SETTINGS,
      ...this.loadStoredSettings(),
      ...initial,
    };
  }

  private loadStoredSettings(): Partial<AudioSettings> {
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Partial<AudioSettings>;
      return {
        master: parsed.master !== undefined ? clamp01(parsed.master) : undefined,
        bgm: parsed.bgm !== undefined ? clamp01(parsed.bgm) : undefined,
        sfx: parsed.sfx !== undefined ? clamp01(parsed.sfx) : undefined,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : undefined,
      };
    } catch {
      return {};
    }
  }

  private saveStoredSettings(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // ignore
    }
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.initialized) {
      try {
        this.ctx = new AudioCtx();
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
        compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        const reverbWet = this.ctx.createGain();
        reverbWet.gain.setValueAtTime(0.32, this.ctx.currentTime);
        this.reverbNode = this.ctx.createConvolver();
        this.reverbNode.buffer = createWuxiaReverbBuffer(this.ctx, 1.9, 2.6);

        this.bgmGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.reverbNode.connect(reverbWet);
        reverbWet.connect(this.masterGain);
        this.masterGain.connect(compressor);
        compressor.connect(this.ctx.destination);

        this.music.attach(this.ctx, this.bgmGain, this.reverbNode);
        this.sfx.attach(this.ctx, this.sfxGain, this.reverbNode);
        this.applyGains();
        this.music.start();
        this.initialized = true;
      } catch {
        // Fallback silently if audio context creation is blocked
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const m = this.settings.muted ? 0 : this.settings.master;
    this.masterGain.gain.setTargetAtTime(m, now, 0.04);
    this.bgmGain.gain.setTargetAtTime(this.settings.bgm, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfx, now, 0.04);
  }

  private duckBgm(duration = 0.65): void {
    if (!this.ctx || !this.bgmGain || this.settings.muted) return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(this.settings.bgm * 0.45, now, 0.03);
    this.bgmGain.gain.setTargetAtTime(this.settings.bgm, now + duration, 0.25);
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  setSettings(partial: Partial<AudioSettings>): void {
    this.settings = {
      master: partial.master !== undefined ? clamp01(partial.master) : this.settings.master,
      bgm: partial.bgm !== undefined ? clamp01(partial.bgm) : this.settings.bgm,
      sfx: partial.sfx !== undefined ? clamp01(partial.sfx) : this.settings.sfx,
      muted: partial.muted !== undefined ? partial.muted : this.settings.muted,
    };
    this.applyGains();
    this.saveStoredSettings();
  }

  setTheme(theme: MusicTheme): void {
    this.music.setTheme(theme);
  }

  getTheme(): MusicTheme {
    return this.music.getTheme();
  }

  setPaused(paused: boolean): void {
    if (!this.ctx) return;
    if (paused && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined);
    } else if (!paused && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  playUiClick(): void {
    this.unlock();
    this.sfx.playUiBrush();
  }

  playUiScroll(): void {
    this.unlock();
    this.sfx.playUiScroll();
  }

  playEnhance(success: boolean): void {
    this.unlock();
    this.sfx.playEnhance(success);
  }

  playAudioPreview(): void {
    this.unlock();
    this.duckBgm(0.9);
    this.sfx.playGoldenDrop();
    this.sfx.playSkillBreak(true);
  }

  handleGameEvents(events: GameEvent[]): void {
    if (!this.initialized || this.settings.muted || events.length === 0) return;
    const nowMs = Date.now();
    for (const ev of events) {
      switch (ev.type) {
        case 'skill_cast':
          this.sfx.playElementCast(ev.element, ev.slot);
          break;
        case 'hit':
          if (nowMs - this.lastHitSfxTime > 65) {
            this.lastHitSfxTime = nowMs;
            this.sfx.playHit(ev.crit, ev.element);
          }
          break;
        case 'reaction':
          this.sfx.playReaction(ev.a, ev.b);
          break;
        case 'break':
          this.duckBgm(0.6);
          this.sfx.playSkillBreak(ev.staggered);
          break;
        case 'perfect_dodge':
          this.duckBgm(0.5);
          this.sfx.playPerfectDodge();
          break;
        case 'dash':
          this.sfx.playDash();
          break;
        case 'boss_spawn':
          this.duckBgm(1.0);
          this.sfx.playBossSpawn();
          break;
        case 'loot_drop':
          if (ev.isGold) {
            this.duckBgm(0.6);
            this.sfx.playGoldenDrop();
          }
          break;
        case 'level_up':
          this.duckBgm(0.8);
          this.sfx.playLevelUp();
          break;
        default:
          break;
      }
    }
  }
}

export const audioManager = new AudioManager();

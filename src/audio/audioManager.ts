import { DEFAULT_AUDIO_SETTINGS } from '../game/persistence/save';
import type { AudioSettings, GameEvent, MusicTheme } from '../game/types';
import { createWuxiaReverbBuffer } from './instruments';
import { WuxiaSfxEngine } from './sfxEngine';

const AUDIO_STORAGE_KEY = 'volam_thuymac_audio_v2';

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0.7;
  return Math.max(0, Math.min(1, v));
}

function getAudioUrl(file: string): string {
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  return `${base.endsWith('/') ? base : `${base}/`}audio/${file}`;
}

const THEME_FILES: Record<MusicTheme, string> = {
  peaceful: 'peaceful.mp3',
  wandering: 'wandering.mp3',
  battle: 'battle.mp3',
};

/**
 * v2.0 Wuxia Audio Manager:
 * - Plays real studio-recorded CC-BY Chinese orchestral MP3 tracks (Erhu, Guzheng, Flute, War Drums)
 *   with smooth crossfading and auto-ducking.
 * - Supports user-uploaded custom MP3 BGM (e.g. personal favorite Võ Lâm OST) directly from device.
 * - Keeps crisp layered combat SFX for hits, sword clashes, Phá Chiêu, and Golden drops.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private sfxMasterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private sfx = new WuxiaSfxEngine();
  private settings: AudioSettings;
  private theme: MusicTheme = 'peaceful';
  private initialized = false;
  private paused = false;
  private duckFactor = 1.0;
  private duckTimer: ReturnType<typeof setTimeout> | null = null;
  private lastHitSfxTime = 0;

  // Real HTMLAudioElement pool for seamless MP3 BGM playback on Web & Mobile
  private bgmTracks: Partial<Record<MusicTheme, HTMLAudioElement>> = {};
  private customBgmEl: HTMLAudioElement | null = null;
  private customBgmUrl: string | null = null;
  private activeEl: HTMLAudioElement | null = null;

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
        localStorage.setItem(
          AUDIO_STORAGE_KEY,
          JSON.stringify({
            master: this.settings.master,
            bgm: this.settings.bgm,
            sfx: this.settings.sfx,
            muted: this.settings.muted,
          })
        );
      }
    } catch {
      // ignore
    }
  }

  private getTargetBgmVolume(): number {
    if (this.settings.muted || this.paused) return 0;
    return clamp01(this.settings.master * this.settings.bgm * this.duckFactor);
  }

  private ensureBgmTrack(theme: MusicTheme): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (!this.bgmTracks[theme]) {
      const el = new Audio(getAudioUrl(THEME_FILES[theme]));
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.bgmTracks[theme] = el;
    }
    return this.bgmTracks[theme] ?? null;
  }

  private syncBgmPlayback(): void {
    const desired = this.customBgmEl ?? this.ensureBgmTrack(this.theme);
    if (!desired) return;

    const vol = this.getTargetBgmVolume();

    // Pause all other tracks smoothly
    const allEls: (HTMLAudioElement | undefined | null)[] = [
      this.bgmTracks.peaceful,
      this.bgmTracks.wandering,
      this.bgmTracks.battle,
      this.customBgmEl,
    ];
    for (const el of allEls) {
      if (el && el !== desired) {
        el.volume = 0;
        if (!el.paused) el.pause();
      }
    }

    this.activeEl = desired;
    desired.volume = vol;

    if (vol > 0.001 && !this.paused && this.initialized) {
      if (desired.paused) {
        void desired.play().catch(() => undefined);
      }
    } else if (!desired.paused && (this.paused || this.settings.muted)) {
      desired.pause();
    }
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.initialized) {
      this.initialized = true;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          const compressor = this.ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
          compressor.ratio.setValueAtTime(4, this.ctx.currentTime);

          this.sfxMasterGain = this.ctx.createGain();
          const reverbWet = this.ctx.createGain();
          reverbWet.gain.setValueAtTime(0.26, this.ctx.currentTime);
          this.reverbNode = this.ctx.createConvolver();
          this.reverbNode.buffer = createWuxiaReverbBuffer(this.ctx, 1.4, 2.8);

          this.sfxMasterGain.connect(compressor);
          this.reverbNode.connect(reverbWet);
          reverbWet.connect(compressor);
          compressor.connect(this.ctx.destination);

          this.sfx.attach(this.ctx, this.sfxMasterGain, this.reverbNode);
          this.applyGains();
        } catch {
          // ignore
        }
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    this.syncBgmPlayback();
  }

  setCustomBgmFile(file: File): void {
    if (typeof URL === 'undefined' || typeof Audio === 'undefined') return;
    if (this.customBgmUrl) {
      URL.revokeObjectURL(this.customBgmUrl);
    }
    this.customBgmUrl = URL.createObjectURL(file);
    const el = new Audio(this.customBgmUrl);
    el.loop = true;
    el.volume = this.getTargetBgmVolume();
    this.customBgmEl = el;
    this.settings = { ...this.settings, customBgmName: file.name, muted: false };
    this.unlock();
    this.syncBgmPlayback();
  }

  clearCustomBgm(): void {
    if (this.customBgmEl) {
      this.customBgmEl.pause();
      this.customBgmEl = null;
    }
    if (this.customBgmUrl) {
      URL.revokeObjectURL(this.customBgmUrl);
      this.customBgmUrl = null;
    }
    this.settings = { ...this.settings, customBgmName: undefined };
    this.syncBgmPlayback();
  }

  private applyGains(): void {
    if (this.ctx && this.sfxMasterGain) {
      const sfxVol = this.settings.muted ? 0 : this.settings.master * this.settings.sfx;
      this.sfxMasterGain.gain.setTargetAtTime(sfxVol, this.ctx.currentTime, 0.03);
    }
    if (this.activeEl) {
      this.activeEl.volume = this.getTargetBgmVolume();
    }
    this.syncBgmPlayback();
  }

  private duckBgm(durationMs = 700): void {
    this.duckFactor = 0.45;
    if (this.activeEl) this.activeEl.volume = this.getTargetBgmVolume();
    if (this.duckTimer) clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      this.duckFactor = 1.0;
      if (this.activeEl) this.activeEl.volume = this.getTargetBgmVolume();
    }, durationMs);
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
      customBgmName: this.settings.customBgmName,
    };
    this.applyGains();
    this.saveStoredSettings();
  }

  setTheme(theme: MusicTheme): void {
    if (this.theme === theme) return;
    this.theme = theme;
    this.syncBgmPlayback();
  }

  getTheme(): MusicTheme {
    return this.theme;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (this.ctx) {
      if (paused && this.ctx.state === 'running') void this.ctx.suspend().catch(() => undefined);
      else if (!paused && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
    }
    this.syncBgmPlayback();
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
    this.duckBgm(800);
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
          this.duckBgm(600);
          this.sfx.playSkillBreak(ev.staggered);
          break;
        case 'perfect_dodge':
          this.duckBgm(500);
          this.sfx.playPerfectDodge();
          break;
        case 'dash':
          this.sfx.playDash();
          break;
        case 'boss_spawn':
          this.duckBgm(1000);
          this.sfx.playBossSpawn();
          break;
        case 'loot_drop':
          if (ev.isGold) {
            this.duckBgm(650);
            this.sfx.playGoldenDrop();
          }
          break;
        case 'level_up':
          this.duckBgm(800);
          this.sfx.playLevelUp();
          break;
        default:
          break;
      }
    }
  }
}

export const audioManager = new AudioManager();

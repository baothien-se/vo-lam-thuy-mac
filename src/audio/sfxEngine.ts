import type { Element, SkillSlot } from '../game/types';
import {
  getWhiteNoiseBuffer,
  playBronzeGong,
  playGuzhengGlissando,
  playGuzhengNote,
  playWarDrum,
  playWoodblock,
} from './instruments';

export class WuxiaSfxEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private reverb: AudioNode | null = null;

  attach(ctx: AudioContext, bus: GainNode, reverb: AudioNode | null): void {
    this.ctx = ctx;
    this.bus = bus;
    this.reverb = reverb;
  }

  playElementCast(element: Element, slot: SkillSlot): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const intensity = slot === 'ult' ? 1.35 : slot === 's2' ? 1.12 : slot === 's1' ? 1.0 : 0.65;

    switch (element) {
      case 'kim': {
        // Metallic blade ring + sharp air cut
        this.playFilteredNoise(now, 2400, 0.14 * intensity, 0.16 * intensity, 'bandpass', 1.8);
        this.playTone(now, slot === 'ult' ? 740 : 1180, 520, 'triangle', 0.14 * intensity, 0.24 * intensity);
        if (slot === 'ult') playBronzeGong(this.ctx, this.bus, this.reverb, now, 185, 0.24, 1.8);
        break;
      }
      case 'moc': {
        // Whipping bamboo dart + venomous hiss
        this.playFilteredNoise(now, 3600, 0.11 * intensity, 0.17 * intensity, 'highpass', 1.2);
        this.playTone(now, 880, 320, 'sawtooth', 0.08 * intensity, 0.15 * intensity);
        break;
      }
      case 'thuy': {
        // Crystalline frost chime + water whoosh
        this.playFilteredNoise(now, 1400, 0.18 * intensity, 0.15 * intensity, 'bandpass', 2.4);
        playGuzhengNote(this.ctx, this.bus, this.reverb, slot === 'ult' ? 880 : 1174.66, now, 0.16 * intensity, 0.9);
        break;
      }
      case 'hoa': {
        // Blazing dragon roar + fire burst
        this.playFilteredNoise(now, 520, 0.28 * intensity, 0.22 * intensity, 'lowpass', 0.9);
        this.playTone(now, 210, 68, 'sawtooth', 0.16 * intensity, 0.28 * intensity);
        if (slot === 'ult') playWarDrum(this.ctx, this.bus, this.reverb, now, 0.34, true);
        break;
      }
      case 'tho': {
        // Deep Tai Chi seismic rumble + sword hum
        playWarDrum(this.ctx, this.bus, this.reverb, now, 0.2 * intensity, slot === 'ult');
        this.playTone(now, 440, 293.66, 'sine', 0.13 * intensity, 0.28 * intensity);
        break;
      }
    }
  }

  playHit(crit: boolean, element: Element): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const freqMap: Record<Element, number> = { kim: 920, moc: 620, thuy: 1080, hoa: 420, tho: 260 };
    const f = freqMap[element];
    this.playTone(now, crit ? f * 1.35 : f, f * 0.45, crit ? 'triangle' : 'sine', crit ? 0.16 : 0.09, 0.11);
    if (crit) {
      this.playFilteredNoise(now, 2800, 0.07, 0.12, 'highpass', 1.4);
    }
  }

  playReaction(a: Element, b: Element): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    playWarDrum(this.ctx, this.bus, this.reverb, now, 0.28, true);
    const notes: Record<Element, number> = { kim: 587.33, moc: 440, thuy: 659.25, hoa: 739.99, tho: 369.99 };
    playGuzhengNote(this.ctx, this.bus, this.reverb, notes[a], now, 0.22, 1.1, -0.35);
    playGuzhengNote(this.ctx, this.bus, this.reverb, notes[b] * 1.5, now + 0.04, 0.22, 1.2, 0.35);
    this.playFilteredNoise(now, 1200, 0.24, 0.22, 'bandpass', 1.1);
  }

  playSkillBreak(staggered: boolean): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    // Crisp steel clash + resonant bronze gong
    this.playTone(now, 1680, 620, 'sawtooth', 0.22, 0.18);
    this.playFilteredNoise(now, 3400, 0.16, 0.24, 'bandpass', 2.0);
    playBronzeGong(this.ctx, this.bus, this.reverb, now + 0.02, staggered ? 132 : 176, staggered ? 0.3 : 0.2, 2.0);
  }

  playPerfectDodge(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    // Cinematic ink-time dilation low-pass sweep + sharp jade bell
    this.playTone(now, 980, 190, 'sine', 0.24, 0.34);
    this.playFilteredNoise(now, 1900, 0.22, 0.16, 'bandpass', 2.6);
    playGuzhengNote(this.ctx, this.bus, this.reverb, 1174.66, now + 0.03, 0.25, 1.5, 0);
  }

  playDash(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    this.playFilteredNoise(now, 1600, 0.16, 0.14, 'bandpass', 1.6);
  }

  playBossSpawn(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    playWarDrum(this.ctx, this.bus, this.reverb, now, 0.36, true);
    playWarDrum(this.ctx, this.bus, this.reverb, now + 0.22, 0.34, true);
    playBronzeGong(this.ctx, this.bus, this.reverb, now + 0.35, 118, 0.32, 2.8);
  }

  playGoldenDrop(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    playGuzhengGlissando(
      this.ctx,
      this.bus,
      this.reverb,
      [587.33, 659.25, 739.99, 880, 1174.66],
      now,
      0.055,
      0.22
    );
  }

  playLevelUp(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    playGuzhengGlissando(
      this.ctx,
      this.bus,
      this.reverb,
      [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66],
      now,
      0.06,
      0.23
    );
    playBronzeGong(this.ctx, this.bus, this.reverb, now + 0.18, 196, 0.18, 2.2);
  }

  playEnhance(success: boolean): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    if (success) {
      this.playTone(now, 1040, 1480, 'triangle', 0.18, 0.22);
      playGuzhengGlissando(this.ctx, this.bus, this.reverb, [587.33, 739.99, 880, 1174.66], now + 0.06, 0.05, 0.2);
    } else {
      this.playTone(now, 320, 160, 'sawtooth', 0.15, 0.26);
    }
  }

  playUiBrush(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    playWoodblock(this.ctx, this.bus, now, 840, 0.09);
    this.playFilteredNoise(now, 2200, 0.05, 0.06, 'bandpass', 2.2);
  }

  playUiScroll(): void {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    this.playFilteredNoise(now, 1500, 0.12, 0.08, 'bandpass', 1.4);
    playGuzhengNote(this.ctx, this.bus, this.reverb, 587.33, now, 0.1, 0.65);
  }

  private playTone(
    when: number,
    startFreq: number,
    endFreq: number,
    type: OscillatorType,
    gain: number,
    duration: number
  ): void {
    if (!this.ctx || !this.bus) return;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), when + duration);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(gain, when + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0008, when + duration);
    osc.connect(amp);
    amp.connect(this.bus);
    osc.start(when);
    osc.stop(when + duration + 0.03);
  }

  private playFilteredNoise(
    when: number,
    freq: number,
    duration: number,
    gain: number,
    type: BiquadFilterType,
    q: number
  ): void {
    if (!this.ctx || !this.bus) return;
    const src = this.ctx.createBufferSource();
    src.buffer = getWhiteNoiseBuffer(this.ctx);
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, when);
    filter.Q.setValueAtTime(q, when);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(gain, when + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0008, when + duration);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.bus);
    src.start(when);
    src.stop(when + duration + 0.04);
  }
}

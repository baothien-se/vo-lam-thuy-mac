// Physical-modeling & expressive Wuxia instruments built purely on Web Audio API

export function createWuxiaReverbBuffer(ctx: AudioContext, duration = 1.9, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const white = Math.random() * 2 - 1;
      // Warm wooden hall low-pass damping over time
      lp = lp * 0.72 + white * 0.28;
      const env = Math.pow(1 - t, decay);
      // Add subtle early reflections in first 45ms
      const early = i < rate * 0.045 && i % Math.floor(rate * 0.011) < 8 ? 0.35 : 1.0;
      data[i] = lp * env * early * 0.55;
    }
  }
  return impulse;
}

const guzhengBufferCache = new Map<string, AudioBuffer>();

/**
 * Karplus-Strong plucked string synthesis tuned for Guzheng (Cổ Tranh)
 */
function getGuzhengBuffer(ctx: AudioContext, freq: number, duration: number): AudioBuffer {
  const key = `${Math.round(freq * 10)}_${Math.round(duration * 10)}`;
  const cached = guzhengBufferCache.get(key);
  if (cached) return cached;

  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const buffer = ctx.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);

  const period = Math.max(8, Math.round(rate / freq));
  const ring = new Float32Array(period);
  // Pluck excitation: smooth triangular + warm noise burst
  let prev = 0;
  for (let i = 0; i < period; i++) {
    const raw = (Math.random() * 2 - 1) * 0.65 + Math.sin((i / period) * Math.PI * 2) * 0.35;
    prev = prev * 0.45 + raw * 0.55;
    ring[i] = prev;
  }

  // Damping tailored to silk/steel Guzheng strings (bright attack, singing sustain)
  const damp = freq > 500 ? 0.9945 : 0.9968;
  let idx = 0;
  for (let i = 0; i < length; i++) {
    const sample = ring[idx];
    const nextIdx = (idx + 1) % period;
    // Karplus-Strong two-point averaging filter
    ring[idx] = (sample + ring[nextIdx]) * 0.5 * damp;
    // Soft fade out at very end to prevent click
    const tail = i > length - 400 ? (length - i) / 400 : 1;
    out[i] = sample * tail;
    idx = nextIdx;
  }

  if (guzhengBufferCache.size > 64) {
    const first = guzhengBufferCache.keys().next().value;
    if (first) guzhengBufferCache.delete(first);
  }
  guzhengBufferCache.set(key, buffer);
  return buffer;
}

export function playGuzhengNote(
  ctx: AudioContext,
  dest: AudioNode,
  reverb: AudioNode | null,
  freq: number,
  when: number,
  gain = 0.24,
  duration = 1.65,
  pan = 0
): void {
  const src = ctx.createBufferSource();
  src.buffer = getGuzhengBuffer(ctx, freq, duration);

  // Wooden soundboard body resonance
  const body = ctx.createBiquadFilter();
  body.type = 'peaking';
  body.frequency.setValueAtTime(860, when);
  body.Q.setValueAtTime(1.4, when);
  body.gain.setValueAtTime(4.5, when);

  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.setValueAtTime(Math.min(5800, freq * 7.5), when);
  tone.frequency.exponentialRampToValueAtTime(Math.min(2600, freq * 3.2), when + duration * 0.8);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + duration);

  const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (panner) panner.pan.setValueAtTime(Math.max(-0.8, Math.min(0.8, pan)), when);

  src.connect(body);
  body.connect(tone);
  tone.connect(amp);
  if (panner) {
    amp.connect(panner);
    panner.connect(dest);
    if (reverb) panner.connect(reverb);
  } else {
    amp.connect(dest);
    if (reverb) amp.connect(reverb);
  }

  src.start(when);
  src.stop(when + duration + 0.04);
}

export function playGuzhengGlissando(
  ctx: AudioContext,
  dest: AudioNode,
  reverb: AudioNode | null,
  notes: number[],
  when: number,
  stepSec = 0.055,
  gain = 0.2
): void {
  notes.forEach((freq, i) => {
    const pan = (i / Math.max(1, notes.length - 1)) * 0.8 - 0.4;
    playGuzhengNote(ctx, dest, reverb, freq, when + i * stepSec, gain * (0.85 + i * 0.03), 1.4, pan);
  });
}

let noiseBuffer: AudioBuffer | null = null;
export function getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = ctx.sampleRate * 1.5;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buf;
  return buf;
}

/**
 * Expressive Xiao / Bamboo Flute (Tiêu / Sáo Trúc) with breathy air & gentle vibrato
 */
export function playBambooFlute(
  ctx: AudioContext,
  dest: AudioNode,
  reverb: AudioNode | null,
  freq: number,
  when: number,
  duration = 1.4,
  gain = 0.14,
  slideFromFreq?: number
): void {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sine';
  osc2.type = 'triangle';

  const startFreq = slideFromFreq ?? freq * 0.985;
  osc1.frequency.setValueAtTime(startFreq, when);
  osc1.frequency.exponentialRampToValueAtTime(freq, when + 0.09);
  osc2.frequency.setValueAtTime(startFreq * 2, when);
  osc2.frequency.exponentialRampToValueAtTime(freq * 2, when + 0.09);

  // Expressive vibrato kicks in slightly after note onset
  const vib = ctx.createOscillator();
  const vibGain = ctx.createGain();
  vib.frequency.setValueAtTime(5.3, when);
  vibGain.gain.setValueAtTime(0.001, when);
  vibGain.gain.linearRampToValueAtTime(freq * 0.011, when + Math.min(0.45, duration * 0.4));
  vib.connect(vibGain);
  vibGain.connect(osc1.frequency);

  const harmGain = ctx.createGain();
  harmGain.gain.setValueAtTime(0.14, when);

  // Breathy bamboo air noise
  const breath = ctx.createBufferSource();
  breath.buffer = getWhiteNoiseBuffer(ctx);
  breath.loop = true;
  const breathFilter = ctx.createBiquadFilter();
  breathFilter.type = 'bandpass';
  breathFilter.frequency.setValueAtTime(freq * 1.5, when);
  breathFilter.Q.setValueAtTime(4.2, when);
  const breathGain = ctx.createGain();
  breathGain.gain.setValueAtTime(0.055, when);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(gain, when + Math.min(0.22, duration * 0.25));
  amp.gain.setValueAtTime(gain * 0.92, when + duration * 0.72);
  amp.gain.exponentialRampToValueAtTime(0.0006, when + duration);

  osc1.connect(amp);
  osc2.connect(harmGain);
  harmGain.connect(amp);
  breath.connect(breathFilter);
  breathFilter.connect(breathGain);
  breathGain.connect(amp);

  amp.connect(dest);
  if (reverb) amp.connect(reverb);

  osc1.start(when);
  osc2.start(when);
  vib.start(when);
  breath.start(when);

  const stopAt = when + duration + 0.05;
  osc1.stop(stopAt);
  osc2.stop(stopAt);
  vib.stop(stopAt);
  breath.stop(stopAt);
}

/**
 * Deep Martial War Drum (Trống Chiến Tống Kim)
 */
export function playWarDrum(
  ctx: AudioContext,
  dest: AudioNode,
  reverb: AudioNode | null,
  when: number,
  gain = 0.34,
  accent = false
): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 155 : 122, when);
  osc.frequency.exponentialRampToValueAtTime(accent ? 52 : 44, when + 0.22);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + (accent ? 0.55 : 0.38));

  // Skin slap transient
  const slap = ctx.createBufferSource();
  slap.buffer = getWhiteNoiseBuffer(ctx);
  const slapFilter = ctx.createBiquadFilter();
  slapFilter.type = 'bandpass';
  slapFilter.frequency.setValueAtTime(accent ? 680 : 420, when);
  slapFilter.Q.setValueAtTime(1.2, when);
  const slapGain = ctx.createGain();
  slapGain.gain.setValueAtTime(gain * 0.45, when);
  slapGain.gain.exponentialRampToValueAtTime(0.0008, when + 0.065);

  osc.connect(amp);
  slap.connect(slapFilter);
  slapFilter.connect(slapGain);
  slapGain.connect(dest);
  amp.connect(dest);
  if (reverb) amp.connect(reverb);

  osc.start(when);
  slap.start(when);
  osc.stop(when + 0.6);
  slap.stop(when + 0.09);
}

/**
 * Resonant Bronze Temple Gong (Cồng Đồng)
 */
export function playBronzeGong(
  ctx: AudioContext,
  dest: AudioNode,
  reverb: AudioNode | null,
  when: number,
  baseFreq = 148,
  gain = 0.24,
  duration = 2.6
): void {
  const ratios = [1.0, 1.41, 1.73, 2.26, 2.94, 3.68];
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, when);
  master.gain.linearRampToValueAtTime(gain, when + 0.025);
  master.gain.exponentialRampToValueAtTime(0.0006, when + duration);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(4200, when);
  filter.frequency.exponentialRampToValueAtTime(900, when + duration);

  master.connect(filter);
  filter.connect(dest);
  if (reverb) filter.connect(reverb);

  ratios.forEach((r, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(baseFreq * r, when);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * r * 0.992, when + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1 / (i + 1.15), when);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  });
}

/**
 * Crisp Bamboo Woodblock (Mõ Gỗ)
 */
export function playWoodblock(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  pitch = 780,
  gain = 0.14
): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitch, when);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.86, when + 0.055);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.003);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.07);
  osc.connect(amp);
  amp.connect(dest);
  osc.start(when);
  osc.stop(when + 0.08);
}

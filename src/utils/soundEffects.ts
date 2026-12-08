/**
 * Procedural Web Audio API sound effects for the IGNITE 2.0 Doomsday Tunnel.
 * Synthesizes a visceral metallic/fabric tear-off rupture + sub-bass cosmic whoosh
 * with zero external audio asset dependencies.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playTearOpenSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 1.65;

  // Master compressor/gain to keep the tear cinematic and crisp without clipping
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.85, now);
  master.connect(ctx.destination);

  // Layer 1: Jagged high-tension RIP / TEAR noise burst (amplitude-modulated broadband crackle)
  const tearLen = Math.floor(ctx.sampleRate * 0.95);
  const tearBuf = ctx.createBuffer(1, tearLen, ctx.sampleRate);
  const tearData = tearBuf.getChannelData(0);
  let lastNoise = 0;
  for (let i = 0; i < tearLen; i++) {
    const t = i / tearLen;
    const white = Math.random() * 2 - 1;
    // Jagged micro-rip impulses mimicking tearing heavy parchment / sheet metal
    const jaggedPulse =
      Math.sin(t * 210) * 0.5 + 0.5 > 0.35 ? 1.0 : 0.25;
    const grit = Math.random() > 0.94 ? 1.9 : 1.0;
    lastNoise = lastNoise * 0.28 + white * 0.72;
    const env = Math.sin(Math.min(1, t * 4.5) * (Math.PI / 2)) * Math.pow(1 - t, 0.75);
    tearData[i] = lastNoise * jaggedPulse * grit * env;
  }

  const tearSrc = ctx.createBufferSource();
  tearSrc.buffer = tearBuf;

  const tearBandpass = ctx.createBiquadFilter();
  tearBandpass.type = 'bandpass';
  tearBandpass.Q.setValueAtTime(1.8, now);
  tearBandpass.frequency.setValueAtTime(1400, now);
  tearBandpass.frequency.exponentialRampToValueAtTime(3400, now + 0.22);
  tearBandpass.frequency.exponentialRampToValueAtTime(420, now + 0.9);

  const tearGain = ctx.createGain();
  tearGain.gain.setValueAtTime(0.01, now);
  tearGain.gain.linearRampToValueAtTime(0.95, now + 0.04);
  tearGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

  tearSrc.connect(tearBandpass);
  tearBandpass.connect(tearGain);
  tearGain.connect(master);
  tearSrc.start(now);

  // Layer 2: Deep cinematic Doomsday sub-bass impact drop
  const subOsc = ctx.createOscillator();
  subOsc.type = 'sawtooth';
  subOsc.frequency.setValueAtTime(92, now + 0.04);
  subOsc.frequency.exponentialRampToValueAtTime(28, now + 1.35);

  const subFilter = ctx.createBiquadFilter();
  subFilter.type = 'lowpass';
  subFilter.frequency.setValueAtTime(280, now + 0.04);
  subFilter.frequency.exponentialRampToValueAtTime(65, now + 1.4);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.55, now + 0.09);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

  subOsc.connect(subFilter);
  subFilter.connect(subGain);
  subGain.connect(master);
  subOsc.start(now + 0.03);
  subOsc.stop(now + duration);

  // Layer 3: Cosmic vacuum rush as the tunnel opens into deep space
  const rushLen = Math.floor(ctx.sampleRate * 1.4);
  const rushBuf = ctx.createBuffer(1, rushLen, ctx.sampleRate);
  const rushData = rushBuf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  for (let i = 0; i < rushLen; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.985 * b0 + w * 0.05;
    b1 = 0.94 * b1 + w * 0.14;
    rushData[i] = (b0 + b1) * 1.6;
  }

  const rushSrc = ctx.createBufferSource();
  rushSrc.buffer = rushBuf;

  const rushFilter = ctx.createBiquadFilter();
  rushFilter.type = 'bandpass';
  rushFilter.Q.setValueAtTime(0.9, now);
  rushFilter.frequency.setValueAtTime(180, now + 0.12);
  rushFilter.frequency.exponentialRampToValueAtTime(980, now + 0.55);
  rushFilter.frequency.exponentialRampToValueAtTime(140, now + 1.5);

  const rushGain = ctx.createGain();
  rushGain.gain.setValueAtTime(0.001, now);
  rushGain.gain.linearRampToValueAtTime(0.45, now + 0.32);
  rushGain.gain.exponentialRampToValueAtTime(0.001, now + 1.52);

  rushSrc.connect(rushFilter);
  rushFilter.connect(rushGain);
  rushGain.connect(master);
  rushSrc.start(now + 0.08);
}

export function playDenyThudSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(115, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.35);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);
}

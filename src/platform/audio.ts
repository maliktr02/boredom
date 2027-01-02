/**
 * Procedural sound engine v2 — every effect is synthesised with WebAudio at
 * runtime, so the bundle ships zero audio files.
 *
 * Design language: physical material earcons. "tap" is a wooden click,
 * "slide" is a sheet of paper, "merge" is two pebbles knocking (pitched by
 * tile value), the win jingle is a small bell arpeggio. Each recipe is a
 * list of oscillator/noise layers with envelopes; tiny random pitch/timing
 * jitter keeps repeated sounds from feeling machine-made.
 */

export type SfxName =
  | "tap"
  | "tab"
  | "open"
  | "close"
  | "slide"
  | "merge"
  | "undo"
  | "lose"
  | "win";

export interface SfxOptions {
  /** tile value for pitched earcons (merge) */
  value?: number;
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    // gentle limiter so stacked layers never clip on phone speakers
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 20;
    comp.ratio.value = 8;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** ±x fraction of musical randomness, so nothing ever repeats identically */
const jit = (spread: number) => 1 + (Math.random() * 2 - 1) * spread;

function noiseBuffer(ac: AudioContext): AudioBuffer {
  if (!noise) {
    noise = ac.createBuffer(1, Math.round(ac.sampleRate * 0.6), ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noise;
}

interface OscLayer {
  type: OscillatorType;
  f0: number;
  /** exponential glide target; defaults to f0 (steady tone) */
  f1?: number;
  dur: number;
  gain: number;
  /** seconds after the event */
  at?: number;
  /** per-layer pitch randomness (fraction) */
  jitter?: number;
  /** detune wobble depth in cents, for warm/bell-like tones */
  vibrato?: number;
}

interface NoiseLayer {
  filter: BiquadFilterType;
  f0: number;
  f1?: number;
  q?: number;
  dur: number;
  gain: number;
  at?: number;
  jitter?: number;
}

function oscLayer(ac: AudioContext, t: number, o: OscLayer) {
  const start = t + (o.at ?? 0);
  const f = o.f0 * jit(o.jitter ?? 0.004);
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = o.type;
  osc.frequency.setValueAtTime(f, start);
  if (o.f1)
    osc.frequency.exponentialRampToValueAtTime(
      o.f1 * jit(o.jitter ?? 0.004),
      start + o.dur,
    );
  if (o.vibrato) {
    const lfo = ac.createOscillator();
    const amt = ac.createGain();
    lfo.frequency.value = 5.5 * jit(0.1);
    amt.gain.value = o.vibrato;
    lfo.connect(amt).connect(osc.detune);
    lfo.start(start);
    lfo.stop(start + o.dur + 0.05);
  }
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(o.gain, start + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, start + o.dur);
  osc.connect(env).connect(master!);
  osc.start(start);
  osc.stop(start + o.dur + 0.03);
}

function noiseLayer(ac: AudioContext, t: number, n: NoiseLayer) {
  const start = t + (n.at ?? 0);
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac);
  src.playbackRate.value = jit(0.08);
  const band = ac.createBiquadFilter();
  band.type = n.filter;
  band.frequency.setValueAtTime(n.f0 * jit(n.jitter ?? 0.06), start);
  if (n.f1)
    band.frequency.exponentialRampToValueAtTime(n.f1, start + n.dur * 0.9);
  band.Q.value = n.q ?? 0.8;
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(n.gain, start + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
  src.connect(band).connect(env).connect(master!);
  src.start(start);
  src.stop(start + n.dur + 0.03);
}

/* ------------------------------------------------------------ recipes */

type Layer = OscLayer | NoiseLayer;

const RECIPES: Record<SfxName, (opts: SfxOptions) => Layer[]> = {
  // short dry knock — everything else in the app shares this material
  tap: () => [
    { type: "sine", f0: 340, f1: 210, dur: 0.05, gain: 0.1, jitter: 0.03 },
    { filter: "highpass", f0: 2400, q: 0.7, dur: 0.024, gain: 0.05 },
  ],

  // rounder marimba-ish blip for switching tabs
  tab: () => [
    { type: "triangle", f0: 494, dur: 0.09, gain: 0.08, jitter: 0.015 },
    { type: "sine", f0: 988, dur: 0.06, gain: 0.035, jitter: 0.015 },
  ],

  // game opens: rising paper breath + a warm fifth
  open: () => [
    { filter: "bandpass", f0: 480, f1: 1500, q: 0.7, dur: 0.13, gain: 0.05 },
    { type: "sine", f0: 392, dur: 0.09, gain: 0.055, jitter: 0.01 },
    { type: "sine", f0: 588, dur: 0.1, gain: 0.05, at: 0.055, jitter: 0.01 },
  ],

  // game closes: the same breath falling
  close: () => [
    { filter: "bandpass", f0: 1300, f1: 420, q: 0.7, dur: 0.13, gain: 0.045 },
    { type: "sine", f0: 494, dur: 0.08, gain: 0.05, jitter: 0.01 },
    { type: "sine", f0: 330, dur: 0.12, gain: 0.055, at: 0.05, jitter: 0.01 },
  ],

  // sheet of paper over a table: breathy sweep + faint wood grain
  slide: () => [
    {
      filter: "lowpass",
      f0: 3200,
      f1: 750,
      q: 0.6,
      dur: 0.1,
      gain: 0.06,
      jitter: 0.1,
    },
    { type: "sine", f0: 170, f1: 120, dur: 0.045, gain: 0.035, jitter: 0.06 },
  ],

  // two pebbles knocking; higher tiles ring higher (3 semitones per level)
  merge: ({ value }) => {
    const level = Math.max(2, Math.min(17, Math.log2(value ?? 4)));
    const f = 150 * Math.pow(2, (level - 2) / 3.2);
    return [
      { type: "sine", f0: f, f1: f * 0.8, dur: 0.1, gain: 0.13, jitter: 0.02 },
      {
        filter: "bandpass",
        f0: f * 3,
        q: 1.4,
        dur: 0.05,
        gain: 0.09,
        jitter: 0.05,
      },
      {
        type: "triangle",
        f0: f * 1.5,
        dur: 0.09,
        gain: 0.05,
        at: 0.012,
        jitter: 0.02,
      },
    ];
  },

  // tape-reverse feel: pitch slides down under a soft swish
  undo: () => [
    { type: "sine", f0: 420, f1: 190, dur: 0.13, gain: 0.08, jitter: 0.02 },
    { filter: "lowpass", f0: 900, f1: 2400, q: 0.7, dur: 0.09, gain: 0.03 },
  ],

  // losing: a warm, unhurried descent — sad but never harsh
  lose: () => [
    { type: "triangle", f0: 392, dur: 0.16, gain: 0.075, jitter: 0.004 },
    { type: "triangle", f0: 311, dur: 0.18, gain: 0.075, at: 0.15, jitter: 0.004 },
    {
      type: "triangle",
      f0: 233,
      dur: 0.42,
      gain: 0.08,
      at: 0.32,
      jitter: 0.004,
      vibrato: 12,
    },
    { type: "sine", f0: 116, dur: 0.45, gain: 0.05, at: 0.32 },
  ],

  // winning: bell arpeggio + shimmer tail + one sparkle
  win: () => [
    ...[523, 659, 784, 1047].map(
      (f, i): OscLayer => ({
        type: "triangle",
        f0: f,
        dur: 0.3,
        gain: 0.075,
        at: i * 0.085,
        jitter: 0.006,
        vibrato: 8,
      }),
    ),
    ...[1047, 1319, 1568].map(
      (f, i): OscLayer => ({
        type: "sine",
        f0: f,
        dur: 0.5,
        gain: 0.03,
        at: 0.34 + i * 0.04,
        jitter: 0.006,
      }),
    ),
    { filter: "highpass", f0: 4200, q: 0.7, dur: 0.25, gain: 0.02, at: 0.36 },
  ],
};

export function playSfx(name: SfxName, opts: SfxOptions = {}) {
  const ac = audioContext();
  if (!ac || !master) return;
  const t = ac.currentTime + 0.001;
  for (const layer of RECIPES[name](opts)) {
    if ("filter" in layer) noiseLayer(ac, t, layer);
    else oscLayer(ac, t, layer);
  }
}

/** Unlock/resume audio on the first user gesture (mobile autoplay policy). */
export function primeAudio() {
  document.addEventListener("pointerdown", () => audioContext(), {
    once: true,
  });
}

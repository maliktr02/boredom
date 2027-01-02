/**
 * Procedural sound engine — every effect is synthesised with WebAudio at
 * runtime, so the bundle ships zero audio files. All sounds are short and
 * tied to a game event (see sfx.ts); nothing loops, nothing decorates.
 */

export type SfxName =
  | "tap"
  | "slide"
  | "merge"
  | "undo"
  | "lose"
  | "win";

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noiseBuffer(ac: AudioContext): AudioBuffer {
  if (!noise) {
    noise = ac.createBuffer(1, Math.round(ac.sampleRate * 0.2), ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noise;
}

function tone(
  ac: AudioContext,
  freq: number,
  start: number,
  dur: number,
  gain: number,
  type: OscillatorType = "sine",
  glideTo?: number,
) {
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function whoosh(ac: AudioContext, start: number) {
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac);
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(700, start);
  band.frequency.exponentialRampToValueAtTime(1700, start + 0.07);
  band.Q.value = 0.8;
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(0.05, start + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
  src.connect(band).connect(env).connect(ac.destination);
  src.start(start);
  src.stop(start + 0.2);
}

export function playSfx(name: SfxName) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + 0.001;
  switch (name) {
    case "tap":
      tone(ac, 660, t, 0.05, 0.09, "square", 600);
      break;
    case "slide":
      whoosh(ac, t);
      break;
    case "merge":
      tone(ac, 523, t, 0.09, 0.1, "sine");
      tone(ac, 784, t + 0.03, 0.11, 0.09, "sine");
      break;
    case "undo":
      tone(ac, 420, t, 0.11, 0.07, "sine", 250);
      break;
    case "lose":
      tone(ac, 392, t, 0.14, 0.09, "triangle");
      tone(ac, 330, t + 0.13, 0.16, 0.09, "triangle");
      tone(ac, 262, t + 0.28, 0.3, 0.1, "triangle");
      break;
    case "win":
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(ac, f, t + i * 0.09, 0.25, 0.09, "triangle"),
      );
      tone(ac, 1568, t + 0.4, 0.4, 0.045, "sine");
      break;
  }
}

/** Unlock/resume audio on the first user gesture (mobile autoplay policy). */
export function primeAudio() {
  document.addEventListener("pointerdown", () => audioContext(), { once: true });
}

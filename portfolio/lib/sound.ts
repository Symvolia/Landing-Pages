/**
 * Optional sound layer for the portfolio.
 *
 * - Off by default; the visitor turns it on from the header (choice kept in localStorage).
 * - Everything is synthesised live with Web Audio: no audio files to download.
 * - Deliberately quiet and short: soft sine/triangle blips through a low-pass filter
 *   and a touch of delay, so it accompanies the interface without getting in the way.
 * - The AudioContext is only created after the visitor's click (browser autoplay rules).
 */

const STORAGE_KEY = "np-sound";
const MASTER = 0.55; // overall level; individual sounds stay well below this

// A minor pentatonic: every note sounds good next to every other one
const PENTA = [0, 3, 5, 7, 10];

type Listener = () => void;

let enabled = false;
let hydrated = false;
const listeners = new Set<Listener>();

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bus: AudioNode | null = null;

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  // Respect a previous "on" only after a fresh gesture: we keep the preference
  // but the context still starts on the first interaction.
  try {
    enabled = localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    enabled = false;
  }
  if (enabled) {
    const resume = () => {
      ensureContext();
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
  }
}

function ensureContext() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();

    master = ctx.createGain();
    master.gain.value = MASTER;

    // Gentle tone shaping: round off the top end, glue peaks together
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 4200;
    tone.Q.value = 0.4;

    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -24;
    glue.ratio.value = 3;

    // A little air: short feedback delay, mixed low
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.19;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.22;
    const wet = ctx.createGain();
    wet.gain.value = 0.16;
    delay.connect(feedback).connect(delay);
    delay.connect(wet);

    const input = ctx.createGain();
    input.connect(tone);
    input.connect(delay);
    wet.connect(tone);
    tone.connect(glue).connect(master).connect(ctx.destination);
    bus = input;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeSound(listener: Listener) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isSoundOn() {
  hydrate();
  return enabled;
}

export function setSound(on: boolean) {
  hydrate();
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // storage unavailable: the choice lasts for this visit only
  }
  if (on) {
    ensureContext();
    chord([0, 7, 12], 0.05, 0.07);
  } else {
    theremin.release(true);
    if (ctx && ctx.state === "running") void ctx.suspend();
  }
  emit();
}

function noteHz(step: number, base = 220) {
  const octave = Math.floor(step / PENTA.length);
  const degree = PENTA[((step % PENTA.length) + PENTA.length) % PENTA.length];
  return base * Math.pow(2, octave + degree / 12);
}

/** One soft enveloped tone. */
function blip(freq: number, { volume = 0.06, decay = 0.25, type = "sine" as OscillatorType, delay = 0 } = {}) {
  if (!enabled) return;
  const audio = ensureContext();
  if (!audio || !bus) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
  osc.connect(gain).connect(bus);
  osc.start(start);
  osc.stop(start + decay + 0.05);
}

function chord(steps: number[], spread: number, volume: number, base = 440) {
  steps.forEach((step, index) =>
    blip(base * Math.pow(2, step / 12), { volume, decay: 0.55, type: "sine", delay: index * spread }),
  );
}

/** Interface sounds. All short and quiet. */
export const sfx = {
  /** tiny click: toggles, pause, theme */
  tick() {
    blip(1650, { volume: 0.025, decay: 0.05, type: "sine" });
  },
  /** choosing an option (filters, configurator); index picks a note so a row of options forms a scale */
  select(index = 0) {
    blip(noteHz(index + 5, 220), { volume: 0.05, decay: 0.22, type: "triangle" });
  },
  /** opening a case study */
  open() {
    chord([0, 7], 0.06, 0.045, 440);
  },
  /** closing it */
  close() {
    chord([7, 0], 0.05, 0.03, 440);
  },
  /** form sent */
  success() {
    chord([0, 4, 7, 12], 0.07, 0.045, 523.25);
  },
};

/**
 * Hero waveform as an instrument: pointer x picks a pentatonic note (with glide),
 * pointer y opens the filter, and movement speed sets the volume, so it is silent
 * when the cursor stands still.
 */
export const theremin = (() => {
  let osc: OscillatorNode | null = null;
  let sub: OscillatorNode | null = null;
  let filter: BiquadFilterNode | null = null;
  let gain: GainNode | null = null;
  let lastStep = -1;

  function build(audio: AudioContext) {
    osc = audio.createOscillator();
    osc.type = "sine";
    sub = audio.createOscillator();
    sub.type = "triangle";
    const subGain = audio.createGain();
    subGain.gain.value = 0.25;
    filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.Q.value = 2;
    gain = audio.createGain();
    gain.gain.value = 0;
    osc.connect(filter);
    sub.connect(subGain).connect(filter);
    filter.connect(gain).connect(bus!);
    osc.start();
    sub.start();
  }

  return {
    /** x, y in 0..1 across the hero; speed in px per frame */
    update(x: number, y: number, speed: number) {
      if (!enabled) return;
      const audio = ensureContext();
      if (!audio || !bus) return;
      if (!osc) build(audio);
      const now = audio.currentTime;
      const step = Math.round(x * 10); // two octaves of the pentatonic scale
      if (step !== lastStep) {
        lastStep = step;
        const hz = noteHz(step, 196);
        osc!.frequency.setTargetAtTime(hz, now, 0.06);
        sub!.frequency.setTargetAtTime(hz / 2, now, 0.06);
      }
      filter!.frequency.setTargetAtTime(500 + (1 - y) * 1800, now, 0.1);
      const level = Math.min(speed / 40, 1) * 0.03; // max 0.03: a whisper
      gain!.gain.setTargetAtTime(level, now, level > 0.001 ? 0.08 : 0.35);
    },
    release(immediate = false) {
      if (!ctx || !gain) return;
      gain.gain.setTargetAtTime(0, ctx.currentTime, immediate ? 0.02 : 0.3);
    },
  };
})();

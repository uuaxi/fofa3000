let ctx: AudioContext | null = null;
let rain: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
const SOUND_KEY = "zen_sound_on";

function getCtx(): AudioContext {
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
  if (!on) stopRain();
}

export function playWoodfish(volume = 0.6) {
  if (!isSoundOn()) return;
  const c = getCtx();
  const t = c.currentTime;
  const gain = c.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  gain.connect(c.destination);
  for (const ratio of [1, 1.52]) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(680 * ratio, t);
    o.frequency.exponentialRampToValueAtTime(320 * ratio, t + 0.06);
    o.connect(gain);
    o.start(t);
    o.stop(t + 0.13);
  }
}

export function playBowl(volume = 0.3) {
  if (!isSoundOn()) return;
  const c = getCtx();
  const t = c.currentTime;
  const gain = c.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.8);
  gain.connect(c.destination);
  for (const f of [432, 432 * 1.503]) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t);
    o.connect(gain);
    o.start(t);
    o.stop(t + 3.9);
  }
}

export function isRaining(): boolean {
  return rain !== null;
}

export function startRain() {
  if (rain || !isSoundOn()) return;
  const c = getCtx();
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  const gain = c.createGain();
  gain.gain.value = 0.06;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();
  rain = { src, gain };
}

export function stopRain() {
  if (!rain) return;
  try {
    rain.src.stop();
  } catch {
    /* 已停止 */
  }
  rain = null;
}

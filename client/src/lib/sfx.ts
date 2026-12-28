/**
 * Synthesized UI sound (Web Audio, no audio files). The theme switch is a
 * soft two-tone tick, like a macOS control settling: a short sine "tock"
 * with a faint felt click, a little higher going into light than into dark.
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  ac: AudioContext,
  out: AudioNode,
  t: number,
  freq: number,
  peak: number,
  decay: number
) {
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.82, t + decay);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + decay + 0.02);
}

export function playThemeSwitch(toLight: boolean) {
  try {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + 0.005;

    const out = ac.createBiquadFilter();
    out.type = "lowpass";
    out.frequency.value = 3200;
    out.connect(ac.destination);

    // Felt click: a very short burst of low-passed noise.
    const len = Math.floor(ac.sampleRate * 0.012);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const click = ac.createBufferSource();
    click.buffer = buffer;
    const clickGain = ac.createGain();
    clickGain.gain.value = 0.05;
    click.connect(clickGain).connect(out);
    click.start(t);

    const [first, second] = toLight ? [880, 1320] : [990, 660];
    tone(ac, out, t, first, 0.06, 0.07);
    tone(ac, out, t + 0.055, second, 0.045, 0.11);
  } catch {
    // Sound is decoration; never let it break the toggle.
  }
}

function blip(notes: readonly (readonly [freq: number, at: number])[], peak: number) {
  try {
    const ac = audio();
    if (!ac) return;
    for (const [freq, at] of notes) tone(ac, ac.destination, ac.currentTime + 0.005 + at, freq, peak, 0.09);
  } catch {
    // The game plays the same without sound.
  }
}

export const playJump = () => blip([[520, 0]], 0.035);
export const playSpark = () => blip([[880, 0], [1320, 0.06]], 0.035);
export const playHit = () => blip([[240, 0], [170, 0.09]], 0.06);

/** A soft bell: a sine with two quieter overtones that fade sooner. */
export function playBell(freq: number, delay = 0) {
  try {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + 0.005 + delay;
    for (const [ratio, peak, decay] of [
      [1, 0.09, 1.7],
      [2, 0.03, 0.9],
      [3.01, 0.012, 0.45],
    ] as const) {
      const osc = ac.createOscillator();
      osc.frequency.value = freq * ratio;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + decay + 0.05);
    }
  } catch {
    // The arches still light up without sound.
  }
}

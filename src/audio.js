// Suara sederhana (WebAudio)
import { flags } from './state.js';

let actx;
function beep(freq = 440, dur = 0.08, type = 'square', vol = 0.05, slide = 0) {
  if (flags.muted) return;
  try {
    actx = actx || new AudioContext();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(freq + slide, actx.currentTime + dur);
    g.gain.value = vol; g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  } catch (e) { /* abaikan */ }
}
const sfx = {
  dig: () => beep(120, .1, 'sawtooth', .08, -40), water: () => beep(700, .12, 'sine', .05, -300),
  plant: () => beep(520, .08, 'triangle', .07, 200), harvest: () => { beep(660, .08, 'triangle', .07); setTimeout(() => beep(880, .1, 'triangle', .07), 70); },
  coin: () => { beep(988, .07, 'square', .04); setTimeout(() => beep(1319, .14, 'square', .04), 60); },
  chop: () => beep(200, .09, 'square', .08, -90), fell: () => { beep(140, .25, 'sawtooth', .08, -80); setTimeout(() => beep(90, .2, 'sawtooth', .07), 120); },
  smash: () => beep(300, .06, 'square', .08, 200), crumble: () => { beep(110, .2, 'sawtooth', .09, -50); setTimeout(() => beep(80, .25, 'square', .07), 90); },
  build: () => { beep(240, .06, 'square', .07, 80); setTimeout(() => beep(320, .06, 'square', .07, 80), 80); setTimeout(() => beep(520, .12, 'triangle', .07), 170); },
  no: () => { if (!flags.quiet) beep(160, .15, 'square', .05); },
};

export { sfx };

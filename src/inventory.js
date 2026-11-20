// Inventori: stok benih (dan benih terpilih) — terpisah dari alat (config.TOOLS)
import { CROPS } from './config.js';
import { state } from './state.js';

export const seedTypes = Object.keys(CROPS);

export const seedCount = k => state.seeds[k] ?? 0;
export const addSeed = (k, n = 1) => { state.seeds[k] = seedCount(k) + n; };
/** Kurangi 1 benih; false jika habis. */
export function takeSeed(k) {
  if (seedCount(k) < 1) return false;
  state.seeds[k]--; return true;
}
export function selectSeed(k) { if (CROPS[k]) state.seed = k; }
/** Ganti ke jenis benih berikutnya (melingkar). */
export function cycleSeed() {
  state.seed = seedTypes[(seedTypes.indexOf(state.seed) + 1) % seedTypes.length];
}

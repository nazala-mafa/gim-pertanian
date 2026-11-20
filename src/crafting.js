// Pengolahan: ubah bahan jadi furnitur (Bengkel) atau batang/permata poles (Peleburan)
import { RECIPES } from './config.js';
import { state } from './state.js';

export const costOf = (k, n = 1) => Object.entries(RECIPES[k].cost).map(([m, q]) => [m, q * n]);
export const canCraft = (k, n = 1) => costOf(k, n).every(([m, q]) => (state.crops[m] ?? 0) >= q);
/** Buat n furnitur; false jika bahan kurang. */
export function craft(k, n = 1) {
  if (!canCraft(k, n)) return false;
  for (const [m, q] of costOf(k, n)) state.crops[m] -= q;
  state.crops[k] += n;
  return true;
}

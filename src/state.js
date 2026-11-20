// State game + simpan/muat (localStorage)
import { W, H, SAVE_KEY, FISH } from './config.js';

export const state = {
  money: 50, day: 1, t: 0, rain: false, won: false,
  seeds: { wheat: 5, carrot: 0, pumpkin: 0 },
  crops: { wheat: 0, carrot: 0, pumpkin: 0, nila: 0, mas: 0, lele: 0, koi: 0 },
  mult:  { wheat: 1, carrot: 1, pumpkin: 1, nila: 1, mas: 1, lele: 1, koi: 1 },
  tiles: [],   // tiles[j][i] = {soil, wet, crop:{type,prog}|null}
  tool: 0,
};
for (let j = 0; j < H; j++) {
  state.tiles.push([]);
  for (let i = 0; i < W; i++) state.tiles[j].push({ soil: false, wet: false, crop: null });
}

// flag runtime (tidak disimpan)
export const flags = {
  quiet: false,      // true saat aksi dari klik-tahan (tanpa spam pesan/suara gagal)
  sleeping: false,   // true saat transisi ganti hari
};

export function save() {
  const { money, day, t, rain, won, seeds, crops, mult, tiles } = state;
  localStorage.setItem(SAVE_KEY, JSON.stringify({ money, day, t, rain, won, seeds, crops, mult, tiles }));
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.tiles && s.tiles.length === H) Object.assign(state, s);
  } catch (e) { /* abaikan */ }
  for (const k in FISH) { state.crops[k] ??= 0; state.mult[k] ??= 1; }   // save lama belum punya ikan
}
load();

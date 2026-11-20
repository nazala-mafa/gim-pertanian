// State game + simpan/muat (localStorage)
import { W, H, SAVE_KEY, ITEMS } from './config.js';

export const state = {
  money: 50, day: 1, t: 0, rain: false,
  level: 1, xp: 0,
  quest: { earned: 0, done: 0 },   // progres target aktif & jumlah target selesai
  seed: 'wheat',   // benih terpilih untuk alat Tanam
  seeds: { wheat: 5 },
  crops: { wheat: 0, carrot: 0, tomato: 0, pumpkin: 0, corn: 0, strawberry: 0, eggplant: 0, watermelon: 0, nila: 0, mas: 0, lele: 0, koi: 0, wood: 0, stone: 0, chair: 0, chest: 0, shelf: 0, closet: 0 },
  mult:  { wheat: 1, carrot: 1, tomato: 1, pumpkin: 1, corn: 1, strawberry: 1, eggplant: 1, watermelon: 1, nila: 1, mas: 1, lele: 1, koi: 1, wood: 1, stone: 1, chair: 1, chest: 1, shelf: 1, closet: 1 },
  bhp: {},     // bhp[idBangunan] = kesehatan bangunan (default penuh)
  broken: {},  // broken[indeksBatu] = hari saat dihancurkan
  mined: {},   // mined[indeksBijih] = hari saat ditambang
  felled: {},  // felled[indeksPohon] = hari saat ditebang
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
  muted: localStorage.getItem(SAVE_KEY + '-muted') === '1',   // suara dimatikan (disimpan terpisah)
  sleeping: false,   // true saat transisi ganti hari
};

export function save() {
  const { money, day, t, rain, level, xp, quest, seed, seeds, crops, mult, tiles, felled, broken, mined, bhp } = state;
  localStorage.setItem(SAVE_KEY, JSON.stringify({ money, day, t, rain, level, xp, quest, seed, seeds, crops, mult, tiles, felled, broken, mined, bhp }));
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.tiles && s.tiles.length === H) Object.assign(state, s);
  } catch (e) { /* abaikan */ }
  for (const k in ITEMS) { state.crops[k] ??= 0; state.mult[k] ??= 1; }   // save lama belum punya ikan/kayu
  state.seeds ??= {}; state.seed ??= 'wheat';
  state.level ??= 1; state.xp ??= 0; state.quest ??= { earned: 0, done: 0 };
  state.felled ??= {}; state.broken ??= {}; state.mined ??= {}; state.bhp ??= {};
}
load();

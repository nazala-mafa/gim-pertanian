// Konstanta & data game (tanaman, ikan, alat)
export const W = 12, H = 8;                 // ukuran ladang (tile)
export const DAY_LEN = 90;                  // detik per hari
export const REACH = 3.4;                   // jarak jangkau pemain
export const GOAL = 5000;
export const SAVE_KEY = 'kebun-kecil-save-v1';

export const CROPS = {
  wheat:   { name: 'Gandum', icon: '🌾', seed: 10, price: 30,  grow: 60,  color: 0xe6c350 },
  carrot:  { name: 'Wortel', icon: '🥕', seed: 25, price: 80,  grow: 120, color: 0xf08a24 },
  pumpkin: { name: 'Labu',   icon: '🎃', seed: 80, price: 260, grow: 240, color: 0xe8661a },
};
export const FISH = {
  nila: { name: 'Ikan Nila', icon: '🐟', price: 35,  w: 40 },
  mas:  { name: 'Ikan Mas',  icon: '🐠', price: 55,  w: 30 },
  lele: { name: 'Lele',      icon: '🐡', price: 90,  w: 20 },
  koi:  { name: 'Koi Langka', icon: '🎏', price: 240, w: 6 },
};
export const ITEMS = { ...CROPS, ...FISH };   // semua yang bisa dijual
export const TOOLS = [
  { id: 'hoe',     name: 'Cangkul', icon: '⛏️' },
  { id: 'water',   name: 'Siram',   icon: '💧' },
  { id: 'wheat',   name: 'Gandum',  icon: '🌾', seed: true },
  { id: 'carrot',  name: 'Wortel',  icon: '🥕', seed: true },
  { id: 'pumpkin', name: 'Labu',    icon: '🎃', seed: true },
  { id: 'hand',    name: 'Panen',   icon: '🧺' },
  { id: 'rod',     name: 'Pancing', icon: '🎣' },
];

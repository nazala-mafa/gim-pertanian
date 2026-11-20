// Konstanta & data game (tanaman, ikan, alat)
export const W = 12, H = 8;                 // ukuran ladang (tile)
export const DAY_LEN = 90;                  // detik per hari
export const REACH = 3.4;                   // jarak jangkau pemain
// Level & target berkelanjutan
export const xpNeed = L => Math.round(40 * L ** 1.5);            // EXP untuk naik dari level L ke L+1
export const questFor = L => {                                    // target aktif untuk level L: hasilkan koin dari jualan
  const goal = Math.round((100 + 120 * (L - 1) * (1 + L * 0.15)) / 10) * 10;
  return { goal, coins: Math.round(goal * 0.2), xp: 30 + 20 * L };
};
export const XP = { till: 1, water: 1, plant: 2, chop: 8, smash: 8, fish: 8, koi: 40, harvest: { wheat: 5, carrot: 10, tomato: 15, pumpkin: 25, corn: 35, strawberry: 45, eggplant: 60, watermelon: 90 }, sellPer: 0.1 };
export const SAVE_KEY = 'kebun-kecil-save-v1';

export const CROPS = {
  wheat:   { name: 'Gandum', icon: '🌾', seed: 10, price: 30,  grow: 60,  color: 0xe6c350, level: 1 },
  carrot:  { name: 'Wortel', icon: '🥕', seed: 25, price: 80,  grow: 120, color: 0xf08a24, level: 2 },
  tomato:  { name: 'Tomat',  icon: '🍅', seed: 45, price: 140, grow: 160, color: 0xe03a2e, level: 3 },
  pumpkin: { name: 'Labu',   icon: '🎃', seed: 80, price: 260, grow: 240, color: 0xe8661a, level: 4 },
  corn:    { name: 'Jagung', icon: '🌽', seed: 120, price: 380, grow: 300, color: 0xf2d230, level: 5 },
  strawberry: { name: 'Stroberi', icon: '🍓', seed: 170, price: 540, grow: 360, color: 0xd81e4a, level: 6 },
  eggplant: { name: 'Terong', icon: '🍆', seed: 240, price: 760, grow: 420, color: 0x6a2c91, level: 7 },
  watermelon: { name: 'Semangka', icon: '🍉', seed: 350, price: 1100, grow: 520, color: 0x2e8b3a, level: 8 },
};
export const FISH = {
  nila: { name: 'Ikan Nila', icon: '🐟', price: 35,  w: 40 },
  mas:  { name: 'Ikan Mas',  icon: '🐠', price: 55,  w: 30 },
  lele: { name: 'Lele',      icon: '🐡', price: 90,  w: 20 },
  koi:  { name: 'Koi Langka', icon: '🎏', price: 240, w: 6 },
};
export const WOOD = { wood: { name: 'Kayu', icon: '🪵', price: 25 } };
export const CHOP_HITS = 3, REGROW_DAYS = 3;   // pukulan per pohon, hari sampai tumbuh lagi
export const STONE = { stone: { name: 'Batu', icon: '🪨', price: 40 } };
export const SMASH_HITS = 4, ROCK_REGROW_DAYS = 4;   // pukulan per batu, hari sampai muncul lagi
// Furnitur dibuat di Bengkel dari bahan (kunci cost = id item di state.crops)
export const FURNITURE = {
  chair:  { name: 'Kursi',     icon: '🪑', price: 110, cost: { wood: 3 } },
  chest:  { name: 'Peti',      icon: '🧰', price: 210, cost: { wood: 5 } },
  shelf:  { name: 'Rak Buku',  icon: '📚', price: 330, cost: { wood: 7, stone: 1 } },
  closet: { name: 'Lemari',    icon: '🗄️', price: 560, cost: { wood: 10, stone: 2 } },
};
export const RECIPES = { ...FURNITURE };
export const ITEMS = { ...CROPS, ...FISH, ...WOOD, ...STONE, ...FURNITURE };   // semua yang bisa dijual
export const TOOLS = [
  { id: 'hoe',     name: 'Cangkul', icon: '⛏️' },
  { id: 'water',   name: 'Siram',   icon: '💧' },
  { id: 'plant',   name: 'Tanam',   icon: '🌱' },   // menabur benih terpilih dari inventori
  { id: 'hand',    name: 'Panen',   icon: '🧺' },
  { id: 'rod',     name: 'Pancing', icon: '🎣' },
  { id: 'axe',     name: 'Kapak',   icon: '🪓' },
  { id: 'hammer',  name: 'Palu',    icon: '🔨' },
];

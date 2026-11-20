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
export const XP = { till: 1, water: 1, plant: 2, chop: 8, smash: 8, mine: { coal: 10, copper: 20, iron: 35, gold: 70, gem: 150 }, fish: 8, koi: 40, repair: 15, harvest: { wheat: 5, carrot: 10, tomato: 15, pumpkin: 25, corn: 35, strawberry: 45, eggplant: 60, watermelon: 90 }, sellPer: 0.1 };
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
// Tambang: bijih ditambang dengan Beliung di area tambang (barat); makin langka makin keras & mahal
export const ORES = {
  coal:   { name: 'Batu Bara',  icon: '⚫', price: 60,  hits: 3, level: 1, color: 0x2b2b30, w: 40 },
  copper: { name: 'Tembaga',    icon: '🟠', price: 120, hits: 4, level: 2, color: 0xd9803c, w: 28 },
  iron:   { name: 'Besi',       icon: '⛓️', price: 220, hits: 5, level: 3, color: 0xc9ced6, w: 18 },
  gold:   { name: 'Emas',       icon: '🥇', price: 480, hits: 6, level: 5, color: 0xffcf33, w: 9 },
  gem:    { name: 'Permata',    icon: '💎', price: 1000, hits: 8, level: 7, color: 0x4de1ff, w: 4 },
};
export const ORE_REGROW_DAYS = 3;   // hari sampai tambang terisi lagi
// Furnitur dibuat di Bengkel dari bahan (kunci cost = id item di state.crops)
export const FURNITURE = {
  chair:  { name: 'Kursi',     icon: '🪑', price: 110, cost: { wood: 3 } },
  chest:  { name: 'Peti',      icon: '🧰', price: 210, cost: { wood: 5 } },
  shelf:  { name: 'Rak Buku',  icon: '📚', price: 330, cost: { wood: 7, stone: 1 } },
  closet: { name: 'Lemari',    icon: '🗄️', price: 560, cost: { wood: 10, stone: 2 } },
};
// Peleburan (dekat tambang): olah bijih mentah jadi batang/permata poles bernilai tinggi (cost = id item di state.crops)
export const SMELTED = {
  barCopper: { name: 'Batang Tembaga', icon: '🟧', price: 380,  xp: 15, cost: { copper: 2, coal: 1 } },
  barIron:   { name: 'Batang Besi',    icon: '⬜', price: 680,  xp: 25, cost: { iron: 2, coal: 1 } },
  barGold:   { name: 'Emas Batangan',  icon: '🟨', price: 1500, xp: 50, cost: { gold: 2, coal: 2 } },
  gemCut:    { name: 'Permata Poles',  icon: '🔷', price: 2700, xp: 100, cost: { gem: 1, coal: 2 } },
};
// Hewan liar: takut pada pemain (terancam → kabur), bisa memakan tanaman & merusak bangunan. Diburu dengan Tombak.
export const MEAT = {
  rabbitMeat: { name: 'Daging Kelinci', icon: '🥩', price: 70 },
  pork:       { name: 'Daging Babi Hutan', icon: '🍖', price: 160 },
  venison:    { name: 'Daging Rusa', icon: '🥓', price: 260 },
};
export const ANIMALS = {
  rabbit: { name: 'Kelinci', icon: '🐇', hp: 1, speed: 2.6, flee: 4.2, fleeRange: 6, max: 3, drop: 'rabbitMeat', xp: 12, eatsCrops: true,  hitsBuildings: false, color: 0xd8d2c4 },
  boar:   { name: 'Babi Hutan', icon: '🐗', hp: 3, speed: 2.0, flee: 3.6, fleeRange: 4.5, max: 2, drop: 'pork',  xp: 30, eatsCrops: true,  hitsBuildings: true,  color: 0x6b4a36 },
  deer:   { name: 'Rusa', icon: '🦌', hp: 2, speed: 2.2, flee: 5.2, fleeRange: 8, max: 2, drop: 'venison', xp: 40, eatsCrops: false, hitsBuildings: false, color: 0xb98a58 },
};
export const HUNT_REACH = 4.2;   // jarak lemparan Tombak
// Bangunan bisa rusak oleh hewan; diperbaiki dengan kayu + batu
export const BUILDING_HP = 100, BUILDING_HIT = 12;
export const BUILDING_NAMES = { shop: 'Toko Benih', stall: 'Lapak Jual', workshop: 'Bengkel', smelter: 'Peleburan' };
/** Bahan perbaikan sesuai tingkat kerusakan (frac 0..1) */
export const repairCost = frac => ({ wood: Math.max(1, Math.ceil(frac * 5)), stone: Math.max(1, Math.ceil(frac * 3)) });
export const RECIPES = { ...FURNITURE, ...SMELTED };
export const ITEMS = { ...CROPS, ...FISH, ...WOOD, ...STONE, ...MEAT, ...ORES, ...FURNITURE, ...SMELTED };   // semua yang bisa dijual
export const TOOLS = [
  { id: 'hoe',     name: 'Cangkul', icon: '⛏️' },
  { id: 'water',   name: 'Siram',   icon: '💧' },
  { id: 'plant',   name: 'Tanam',   icon: '🌱' },   // menabur benih terpilih dari inventori
  { id: 'hand',    name: 'Panen',   icon: '🧺' },
  { id: 'rod',     name: 'Pancing', icon: '🎣' },
  { id: 'axe',     name: 'Kapak',   icon: '🪓' },
  { id: 'hammer',  name: 'Palu',    icon: '🔨' },
  { id: 'pick',    name: 'Beliung', icon: '⚒️' },   // menambang bijih di area tambang
  { id: 'spear',   name: 'Tombak',  icon: '🔱' },   // berburu hewan liar
];

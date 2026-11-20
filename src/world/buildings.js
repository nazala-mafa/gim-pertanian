// Bangunan: toko benih & lapak jual
import * as THREE from 'three';
import { scene, mat, box } from '../engine.js';
import { solids } from './scenery.js';
import { state } from '../state.js';
import { BUILDING_HP, BUILDING_HIT, repairCost } from '../config.js';

export const buildings = [];
function makeShop() {
  const g = new THREE.Group();
  box(3.2, 1.8, 2.4, 0xe9d5a8, 0, 0.9, 0, g);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 4), mat(0x3c78c8));
  roof.position.y = 2.45; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; roof.castShadow = true; g.add(roof);
  box(0.7, 1.2, 0.08, 0x6b4426, 0, 0.6, 1.22, g);
  box(0.6, 0.5, 0.08, 0x9ee0ff, -1.0, 1.1, 1.22, g); box(0.6, 0.5, 0.08, 0x9ee0ff, 1.0, 1.1, 1.22, g);
  box(1.4, 0.4, 0.06, 0xfff2c4, 0, 1.95, 1.25, g);          // papan
  const sack = (x, z) => box(0.5, 0.45, 0.4, 0xd9b77a, x, 0.22, z, g);
  sack(-1.9, 1.5); sack(-1.9, 0.9);
  return g;
}
function makeStall() {
  const g = new THREE.Group();
  box(3.2, 0.8, 1.4, 0x8a5a33, 0, 0.4, 0, g);                // meja
  for (const x of [-1.5, 1.5]) box(0.12, 2.0, 0.12, 0x6b4426, x, 1.0, 0.5, g);
  for (let k = 0; k < 8; k++) box(0.4, 0.06, 1.8, k % 2 ? 0xffffff : 0xd9453a, -1.4 + k * 0.4, 2.05 - 0.0, 0.2, g).rotation.x = 0.15;
  box(0.5, 0.3, 0.4, 0xf08a24, -0.8, 0.95, 0, g); box(0.5, 0.3, 0.4, 0xe6c350, 0, 0.95, 0, g);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), mat(0xe8661a));
  p.position.set(0.8, 1.0, 0); p.scale.y = .8; p.castShadow = true; g.add(p);
  return g;
}
function makeWorkshop() {
  const g = new THREE.Group();
  box(3.0, 1.5, 2.2, 0xb98a5a, 0, 0.75, 0, g);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.1, 4), mat(0x8a3b2e));
  roof.position.y = 2.05; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8; roof.castShadow = true; g.add(roof);
  box(0.7, 1.1, 0.08, 0x5a3820, 0, 0.55, 1.12, g);
  box(0.6, 0.45, 0.08, 0x9ee0ff, 1.0, 1.0, 1.12, g);
  box(1.2, 0.35, 0.06, 0xfff2c4, -0.9, 1.35, 1.15, g);       // papan
  for (let k = 0; k < 3; k++) box(1.4, 0.14, 0.14, 0xc99a62, -2.0, 0.1 + k * 0.15, 0.8 - k * 0.05, g);   // tumpukan kayu
  box(0.9, 0.6, 0.6, 0x8a6038, 1.9, 0.3, 0.9, g);              // meja kerja
  return g;
}
function makeSmelter() {
  const g = new THREE.Group();
  box(2.8, 1.6, 2.2, 0x8c8a86, 0, 0.8, 0, g);                       // badan batu
  box(0.9, 1.0, 0.08, 0x1b1a1a, 0, 0.5, 1.12, g);                   // mulut tungku
  box(0.6, 0.35, 0.06, 0xff7a1a, 0, 0.3, 1.16, g).material = new THREE.MeshLambertMaterial({ color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: 0.8 });
  box(0.7, 2.4, 0.7, 0x5e5c59, 0.9, 1.6, -0.4, g);                  // cerobong
  box(0.85, 0.2, 0.85, 0x4a4947, 0.9, 2.85, -0.4, g);
  box(1.1, 0.35, 0.06, 0xfff2c4, -0.8, 1.35, 1.15, g);              // papan
  box(0.7, 0.4, 0.5, 0x3a3a3e, -2.0, 0.2, 0.9, g);                  // tumpukan arang
  return g;
}
function addBuilding(id, group, x, z, r) {
  group.position.set(x, 0, z); scene.add(group);
  buildings.push({ id, x, z, r, group });
  solids.push({ x, z, r: r });
}
addBuilding('shop',  makeShop(),  -5, -9.5, 1.9);
addBuilding('stall', makeStall(),  5, -9.5, 1.8);
addBuilding('workshop', makeWorkshop(), 0, -12.5, 1.7);
addBuilding('smelter', makeSmelter(), -16, -5.5, 1.6);   // di dekat area tambang

// ── Kerusakan & perbaikan ──
export const hpOf = id => state.bhp[id] ?? BUILDING_HP;
export const isBroken = id => hpOf(id) <= 0;
export const damageFrac = id => 1 - hpOf(id) / BUILDING_HP;

/** Warnai/miringkan bangunan sesuai kerusakannya. */
export function refreshBuilding(b) {
  const f = damageFrac(b.id);
  b.group.traverse(o => {
    if (!o.isMesh || !o.material.emissive) return;
    o.userData.em ??= o.material.emissive.getHex();
    if (o.userData.em) return;   // lampu tungku dll tetap
    o.material.emissive.setRGB(f * 0.45, 0, 0);
  });
  const broken = f >= 1;
  b.group.rotation.z = broken ? 0.1 : 0;
  b.group.scale.y = broken ? 0.8 : 1;
}
export function refreshBuildings() { buildings.forEach(refreshBuilding); }

export function damageBuilding(b, n = BUILDING_HIT) {
  state.bhp[b.id] = Math.max(0, hpOf(b.id) - n);
  refreshBuilding(b);
}
/** Perbaiki bangunan: kembalikan false jika bahan kurang / tidak rusak. */
export function repairBuilding(id) {
  const f = damageFrac(id);
  if (f <= 0) return false;
  const cost = repairCost(f);
  if (Object.entries(cost).some(([m, q]) => state.crops[m] < q)) return false;
  for (const [m, q] of Object.entries(cost)) state.crops[m] -= q;
  state.bhp[id] = BUILDING_HP;
  refreshBuilding(buildings.find(b => b.id === id));
  return true;
}
refreshBuildings();

export function nearestBuilding(pos, extra = 2.6) {
  let near = null;
  for (const b of buildings) if (Math.hypot(pos.x - b.x, pos.z - b.z) < b.r + extra) near = b;
  return near;
}

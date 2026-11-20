// Bangunan: toko benih & lapak jual
import * as THREE from 'three';
import { scene, mat, box } from '../engine.js';
import { solids } from './scenery.js';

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
function addBuilding(id, group, x, z, r) {
  group.position.set(x, 0, z); scene.add(group);
  buildings.push({ id, x, z, r });
  solids.push({ x, z, r: r });
}
addBuilding('shop',  makeShop(),  -5, -9.5, 1.9);
addBuilding('stall', makeStall(),  5, -9.5, 1.8);

export function nearestBuilding(pos, extra = 2.6) {
  let near = null;
  for (const b of buildings) if (Math.hypot(pos.x - b.x, pos.z - b.z) < b.r + extra) near = b;
  return near;
}

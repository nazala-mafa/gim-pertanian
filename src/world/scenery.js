// Pemandangan: tanah dasar, pagar, pohon, batu, bunga, jalan setapak
import * as THREE from 'three';
import { scene, mat, box } from '../engine.js';
import { W, H, CHOP_HITS, SMASH_HITS } from '../config.js';
import { riverC, RIVER_HW } from './river.js';

// ───────────────────────── Dunia ─────────────────────────
const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), mat(0x7cc15a));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);

// bercak rumput gelap acak
{
  const g = new THREE.PlaneGeometry(1, 1);
  const m1 = mat(0x6bb04c), m2 = mat(0x8ad066);
  for (let n = 0; n < 160; n++) {
    const p = new THREE.Mesh(g, n % 2 ? m1 : m2);
    p.rotation.x = -Math.PI / 2;
    p.position.set((Math.random() - .5) * 60, 0.01, (Math.random() - .5) * 60);
    p.scale.set(0.6 + Math.random() * 1.6, 0.6 + Math.random() * 1.6, 1);
    scene.add(p);
  }
}

// pagar
{
  const post = 0x8a6038, rail = 0xa87a48;
  const x0 = -W / 2 - 0.3, x1 = W / 2 + 0.3, z0 = -H / 2 - 0.3, z1 = H / 2 + 0.3;
  const fence = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len);
    const ang = Math.atan2(bz - az, bx - ax);
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
      box(0.12, 0.7, 0.12, post, x, 0.35, z, scene);
    }
    for (const y of [0.28, 0.52]) {
      const r = box(len, 0.07, 0.05, rail, (ax + bx) / 2, y, (az + bz) / 2, scene);
      r.rotation.y = -ang;
    }
  };
  fence(x0, z0, x1, z0); fence(x0, z0, x0, z1); fence(x1, z0, x1, z1);
  fence(x0, z1, -1.5, z1); fence(1.5, z1, x1, z1);   // celah di selatan
}

// pohon & batu
export const solids = [];   // lingkaran tabrakan {x,z,r}
export const rocks = [];    // {x,z,group,solid,r0,hp}
export const trees = [];    // {x,z,group,solid,r0,hp}
function tree(x, z, s = 1) {
  const g = new THREE.Group();
  box(0.4 * s, 1.2 * s, 0.4 * s, 0x7a5030, 0, 0.6 * s, 0, g);
  const l1 = new THREE.Mesh(new THREE.ConeGeometry(1.2 * s, 1.8 * s, 7), mat(0x2f8f46));
  l1.position.y = 2 * s; l1.castShadow = true; g.add(l1);
  const l2 = new THREE.Mesh(new THREE.ConeGeometry(0.9 * s, 1.5 * s, 7), mat(0x39a553));
  l2.position.y = 3 * s; l2.castShadow = true; g.add(l2);
  g.position.set(x, 0, z); scene.add(g);
  const solid = { x, z, r: 0.7 * s };
  solids.push(solid);
  trees.push({ x, z, group: g, solid, r0: solid.r, hp: CHOP_HITS });
}
function rock(x, z, s = 1) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 * s), mat(0x9a9a9a));
  m.position.set(x, 0.3 * s, z); m.scale.y = 0.7; m.castShadow = true; scene.add(m);
  const solid = { x, z, r: 0.5 * s };
  solids.push(solid);
  rocks.push({ x, z, group: m, solid, r0: solid.r, hp: SMASH_HITS });
}
[[-11, -6, 1.1], [-13, 0, 1.3], [-10, 6, 1], [-6, -14, 1.2], [3, -15, 1], [6, -14, 1.2], [18, -4, 1.2], [19, 5, 1.3],
 [-16, -10, 1.4], [16, -9, 1.2], [-15, 10, 1.1], [15, 11, 1.3], [0, 14, 1.2], [-8, 13, 1], [8, 14, 1.1]].forEach(a => tree(...a));
[[-8, 8], [7.5, 6.5], [-7, -8.5], [16, -1]].forEach(a => rock(...a));

// bunga hias
{
  const cols = [0xff6f91, 0xffd166, 0xffffff, 0xb28dff];
  for (let n = 0; n < 70; n++) {
    const x = (Math.random() - .5) * 40, z = (Math.random() - .5) * 40;
    if (Math.abs(x) < 7.5 && Math.abs(z) < 5.5) continue;
    if (Math.abs(x) < 2.5 && z > 4) continue;
    if (Math.abs(x - riverC(z)) < RIVER_HW + 0.8) continue;
    box(0.12, 0.12, 0.12, cols[n % 4], x, 0.18, z, scene).castShadow = false;
    box(0.03, 0.15, 0.03, 0x3a8a3a, x, 0.07, z, scene).castShadow = false;
  }
}

// jalan tanah dari ladang ke bangunan
{
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 14), mat(0xc9a56b));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.015, 8.5 - 1); path.receiveShadow = true; scene.add(path);
}

/** Tampilkan/sembunyikan pohon (ditebang = hilang & tidak menghalangi). */
export function setTreeFelled(t, felled) {
  t.group.visible = !felled;
  t.solid.r = felled ? 0 : t.r0;
  if (!felled) t.hp = CHOP_HITS;
}
/** Goyang pohon sesaat saat dipukul. */
export function shakeTree(t) {
  let n = 0;
  const id = setInterval(() => {
    t.group.rotation.z = n++ % 2 ? 0.07 : -0.07;
    if (n > 5) { clearInterval(id); t.group.rotation.z = 0; }
  }, 45);
}

/** Tampilkan/sembunyikan batu (hancur = hilang & tidak menghalangi). */
export function setRockBroken(r, broken) {
  r.group.visible = !broken;
  r.solid.r = broken ? 0 : r.r0;
  if (!broken) r.hp = SMASH_HITS;
}

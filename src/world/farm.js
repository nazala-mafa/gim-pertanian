// Ladang: tile tanah, model tanaman, pertumbuhan
import * as THREE from 'three';
import { scene, mat, box } from '../engine.js';
import { W, H, CROPS } from '../config.js';
import { state } from '../state.js';

export const tx = i => i - (W - 1) / 2;
export const tz = j => j - (H - 1) / 2;
// tile
const soilGeo = new THREE.BoxGeometry(0.94, 0.14, 0.94);
const soilDry = mat(0x8a5a33), soilWet = mat(0x4e301a);
const tileMeshes = [];
const cropGroups = [];
for (let j = 0; j < H; j++) {
  tileMeshes.push([]); cropGroups.push([]);
  for (let i = 0; i < W; i++) {
    const m = new THREE.Mesh(soilGeo, soilDry);
    m.position.set(tx(i), 0.02, tz(j));
    m.receiveShadow = true; m.visible = false;
    scene.add(m);
    tileMeshes[j].push(m);
    const g = new THREE.Group();
    g.position.set(tx(i), 0.09, tz(j));
    scene.add(g);
    cropGroups[j].push(g);
  }
}

// bentuk tanaman
function buildCrop(type) {
  const g = new THREE.Group();
  if (type === 'wheat') {
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * Math.PI * 2, r = 0.22 * (k % 2 ? 1 : .5);
      const stem = box(0.04, 0.55, 0.04, 0x9ac447, Math.cos(a) * r, 0.27, Math.sin(a) * r, g);
      const head = box(0.07, 0.2, 0.07, CROPS.wheat.color, Math.cos(a) * r, 0.6, Math.sin(a) * r, g);
      stem.castShadow = head.castShadow = false;
    }
  } else if (type === 'carrot') {
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * Math.PI * 2 + .4;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.45, 5), mat(0x3fa142));
      leaf.position.set(Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12);
      leaf.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
      g.add(leaf);
    }
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 6), mat(CROPS.carrot.color));
    root.position.y = 0.05; root.rotation.x = Math.PI; g.add(root);
  } else if (type === 'tomato') {
    box(0.05, 0.5, 0.05, 0x3fa142, 0, 0.25, 0, g);
    for (const [x, y, z] of [[.15, .2, .05], [-.12, .32, .1], [.05, .4, -.15], [-.1, .15, -.12]]) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(CROPS.tomato.color));
      f.position.set(x, y, z); g.add(f);
    }
    box(0.35, 0.03, 0.12, 0x3fa142, 0, 0.5, 0, g);
  } else if (type === 'corn') {
    box(0.06, 0.9, 0.06, 0x7ab648, 0, 0.45, 0, g);
    for (const s of [1, -1]) { const l = box(0.4, 0.02, 0.08, 0x3fa142, s * .2, 0.55, 0, g); l.rotation.z = s * .5; }
    const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.28, 8), mat(CROPS.corn.color));
    cob.position.set(0.1, 0.5, 0); g.add(cob);
  } else if (type === 'strawberry') {
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2;
      const l = box(0.2, 0.03, 0.14, 0x3fa142, Math.cos(a) * .13, 0.15, Math.sin(a) * .13, g); l.rotation.y = -a;
    }
    for (const [x, z] of [[.16, .1], [-.14, .12], [0, -.2]]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 6), mat(CROPS.strawberry.color));
      f.position.set(x, 0.1, z); f.rotation.x = Math.PI; g.add(f);
    }
  } else if (type === 'eggplant') {
    box(0.05, 0.4, 0.05, 0x4a7a2a, 0, 0.2, 0, g);
    for (const [x, z] of [[.14, 0], [-.14, .05]]) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), mat(CROPS.eggplant.color));
      f.scale.y = 1.9; f.position.set(x, 0.28, z); g.add(f);
      box(0.07, 0.05, 0.07, 0x3fa142, x, 0.5, z, g);
    }
  } else if (type === 'watermelon') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), mat(CROPS.watermelon.color));
    body.scale.set(1.15, 0.85, 0.9); body.position.y = 0.27; body.castShadow = true; g.add(body);
    for (const z of [-.15, 0, .15]) box(0.7, 0.02, 0.05, 0x1c5a26, 0, 0.5, z, g);
    const leaf = box(0.3, 0.02, 0.2, 0x3fa142, 0.3, 0.12, 0.25, g); leaf.rotation.y = .6;
  } else {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), mat(CROPS.pumpkin.color));
    body.scale.y = 0.75; body.position.y = 0.24; body.castShadow = true; g.add(body);
    box(0.07, 0.14, 0.07, 0x4a7a2a, 0, 0.5, 0, g);
    const leaf = box(0.3, 0.02, 0.2, 0x3fa142, 0.25, 0.3, 0.2, g); leaf.rotation.y = .6;
  }
  return g;
}
const sproutGeo = new THREE.ConeGeometry(0.06, 0.18, 5);
function buildSprout() {
  const g = new THREE.Group();
  const s = new THREE.Mesh(sproutGeo, mat(0x6cc04a)); s.position.y = 0.09; g.add(s);
  return g;
}

export function refreshTile(i, j) {
  const t = state.tiles[j][i];
  const m = tileMeshes[j][i], g = cropGroups[j][i];
  m.visible = t.soil;
  m.material = t.wet ? soilWet : soilDry;
  g.clear();
  if (t.crop) {
    const p = Math.min(1, t.crop.prog / CROPS[t.crop.type].grow);
    if (p < 0.2) { g.add(buildSprout()); g.scale.setScalar(1); }
    else { g.add(buildCrop(t.crop.type)); g.scale.setScalar(0.35 + 0.65 * p); }
    g.userData.ripe = p >= 1;
    g.userData.stage = p < 0.2 ? 0 : 1;
  }
}
export function refreshAll() { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) refreshTile(i, j); }
refreshAll();

export function growCrops(dt) {
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = state.tiles[j][i];
    if (t.crop && t.wet) {
      const c = CROPS[t.crop.type];
      const before = t.crop.prog;
      t.crop.prog = Math.min(c.grow, before + dt);
      const pb = before / c.grow, pa = t.crop.prog / c.grow;
      if (Math.floor(pa * 8) !== Math.floor(pb * 8) || (pb < 1 && pa >= 1)) refreshTile(i, j);
    }
  }
}

export function updateFarm(now) {
  // tanaman matang bergoyang
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const g = cropGroups[j][i];
    if (g.userData.ripe) g.position.y = 0.09 + Math.abs(Math.sin(now * 3 + i + j)) * 0.04;
    else if (g.position.y !== 0.09) g.position.y = 0.09;
  }
}

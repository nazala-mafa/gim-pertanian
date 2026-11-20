// Sungai: pita air, riak, jembatan, dan fungsi bantu posisi air
import * as THREE from 'three';
import { scene, mat, box } from '../engine.js';

export const RIVER_HW = 1.5, BRIDGE_Z = 3.5;
export const riverC = z => 11.5 + Math.sin(z * 0.22) * 1.3;
export const isWater = (x, z, m = 0.25) => Math.abs(x - riverC(z)) < RIVER_HW - m;
export const blockedByRiver = (x, z) => Math.abs(x - riverC(z)) < RIVER_HW + 0.1 && Math.abs(z - BRIDGE_Z) > 1.0;
function ribbon(hw, y, material) {
  const pos = [], idx = [];
  for (let z = -30, n = 0; z <= 30; z++, n++) {
    pos.push(riverC(z) - hw, y, z, riverC(z) + hw, y, z);
    if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; scene.add(m);
  return m;
}
ribbon(RIVER_HW + 0.55, 0.02, mat(0xd8c690));
ribbon(RIVER_HW, 0.04, new THREE.MeshLambertMaterial({ color: 0x3a9fe0, transparent: true, opacity: 0.88 }));
const ripples = [];
for (let n = 0; n < 45; n++) {
  const r = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.06), new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.55 }));
  r.rotation.x = -Math.PI / 2;
  r.userData = { z: -30 + Math.random() * 60, o: (Math.random() - .5) * 1.8, sp: 0.8 + Math.random() * 0.8 };
  scene.add(r); ripples.push(r);
}
// jembatan
{
  const g = new THREE.Group(), c = riverC(BRIDGE_Z), len = RIVER_HW * 2 + 1.6;
  box(len, 0.14, 1.9, 0xa87a48, 0, 0.15, 0, g);
  for (let k = 0; k < 9; k++) box(0.04, 0.16, 1.92, 0x6b4426, -len / 2 + 0.3 + k * (len - 0.6) / 8, 0.15, 0, g);
  for (const sz of [-0.9, 0.9]) {
    box(len, 0.07, 0.07, 0x6b4426, 0, 0.75, sz, g);
    for (const sx of [-len / 2 + 0.1, 0, len / 2 - 0.1]) box(0.1, 0.65, 0.1, 0x6b4426, sx, 0.45, sz, g);
  }
  g.position.set(c, 0, BRIDGE_Z); scene.add(g);
}

export function updateRiver(dt) {
  for (const r of ripples) {
    const d = r.userData; d.z += dt * d.sp; if (d.z > 30) d.z = -30;
    r.position.set(riverC(d.z) + d.o, 0.06, d.z);
  }
}

// Pemain: model, gerak, dan tabrakan
import * as THREE from 'three';
import { scene, mat, box } from './engine.js';
import { W, H } from './config.js';
import { solids, blockedByRiver } from './world/index.js';

export const player = new THREE.Group();
{
  box(0.5, 0.55, 0.35, 0x3b82c4, 0, 0.55, 0, player);                       // badan
  box(0.16, 0.4, 0.16, 0x4a3b2a, -0.14, 0.2, 0, player);
  box(0.16, 0.4, 0.16, 0x4a3b2a, 0.14, 0.2, 0, player);                     // kaki
  box(0.12, 0.4, 0.12, 0xf2c9a0, -0.33, 0.55, 0, player);
  box(0.12, 0.4, 0.12, 0xf2c9a0, 0.33, 0.55, 0, player);                    // tangan
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), mat(0xf2c9a0));
  head.position.y = 1.07; head.castShadow = true; player.add(head);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 16), mat(0xe8c26a));
  hat.position.y = 1.22; hat.castShadow = true; player.add(hat);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.2, 14), mat(0xe8c26a));
  top.position.y = 1.33; top.castShadow = true; player.add(top);
  box(0.06, 0.06, 0.06, 0x222222, -0.09, 1.1, 0.22, player);
  box(0.06, 0.06, 0.06, 0x222222, 0.09, 1.1, 0.22, player);
}
player.position.set(0, 0, 6);
scene.add(player);

// arah hadap & fase animasi jalan (dipakai juga oleh memancing)
export const pose = { facing: 0, walkPhase: 0 };

const SPEED = 4.6;

function canStand(nx, nz) {
  if (Math.abs(nx) > 24 || Math.abs(nz) > 24) return false;
  if (blockedByRiver(nx, nz)) return false;
  for (const s of solids) if (Math.hypot(nx - s.x, nz - s.z) < s.r + 0.3) return false;
  // pagar ladang: hanya boleh masuk lewat celah selatan
  const inX = Math.abs(nx) < W / 2 + 0.55, inZ = Math.abs(nz) < H / 2 + 0.55;
  const edge = (Math.abs(Math.abs(nx) - (W / 2 + 0.3)) < 0.4 && inZ) ||
               (Math.abs(Math.abs(nz) - (H / 2 + 0.3)) < 0.4 && inX && !(nz > 0 && Math.abs(nx) < 1.6));
  return !edge;
}

/** keys: peta tombol yang sedang ditekan; enabled: false saat panel terbuka / tidur */
export function updatePlayer(dt, keys, enabled) {
  let dx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let dz = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const moving = (dx || dz) && enabled;
  if (moving) {
    const l = Math.hypot(dx, dz); dx /= l; dz /= l;
    const sp = SPEED * dt, p = player.position;
    if (canStand(p.x + dx * sp, p.z)) p.x += dx * sp;
    if (canStand(p.x, p.z + dz * sp)) p.z += dz * sp;
    pose.facing = Math.atan2(dx, dz);
    pose.walkPhase += dt * 12;
  }
  // rotasi halus
  let da = pose.facing - player.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da));
  player.rotation.y += da * Math.min(1, dt * 14);
  player.position.y = moving ? Math.abs(Math.sin(pose.walkPhase)) * 0.08 : 0;
}

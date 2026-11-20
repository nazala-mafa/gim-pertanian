// Hewan liar: kabur saat terancam, memakan tanaman, merusak bangunan; bisa diburu dengan Tombak
import * as THREE from 'three';
import { scene, mat, box } from './engine.js';
import { ANIMALS, HUNT_REACH, XP } from './config.js';
import { state, save } from './state.js';
import { player } from './player.js';
import { sfx } from './audio.js';
import { addXp } from './progress.js';
import { toast, popText } from './ui.js';
import { tx, tz, refreshTile, buildings, damageBuilding, isBroken, blockedByRiver } from './world/index.js';
import { W, H } from './config.js';

export const animals = [];   // {type,d,group,x,z,hp,mode,timer,tx,tz,target,hits,cool,alert}
const LIMIT = 23;
const rnd = (a, b) => a + Math.random() * (b - a);

// ── Model ──
function buildModel(type) {
  const d = ANIMALS[type], g = new THREE.Group(), c = d.color;
  if (type === 'rabbit') {
    box(0.34, 0.3, 0.5, c, 0, 0.25, 0, g);
    box(0.24, 0.22, 0.24, c, 0, 0.42, 0.28, g);
    box(0.06, 0.28, 0.06, c, -0.07, 0.68, 0.26, g); box(0.06, 0.28, 0.06, c, 0.07, 0.68, 0.26, g);   // telinga
    box(0.14, 0.14, 0.14, 0xffffff, 0, 0.3, -0.3, g);                                                    // ekor
    box(0.04, 0.04, 0.04, 0x222222, -0.07, 0.46, 0.4, g); box(0.04, 0.04, 0.04, 0x222222, 0.07, 0.46, 0.4, g);
  } else if (type === 'boar') {
    box(0.7, 0.55, 1.1, c, 0, 0.55, 0, g);
    box(0.5, 0.45, 0.45, 0x573a29, 0, 0.55, 0.65, g);                                                    // kepala
    box(0.28, 0.2, 0.2, 0xd9a0a0, 0, 0.5, 0.95, g);                                                      // moncong
    box(0.05, 0.05, 0.18, 0xffffff, -0.13, 0.4, 0.95, g); box(0.05, 0.05, 0.18, 0xffffff, 0.13, 0.4, 0.95, g);   // taring
    for (const [x, z] of [[-.22, .4], [.22, .4], [-.22, -.4], [.22, -.4]]) box(0.14, 0.32, 0.14, 0x3a2a1f, x, 0.16, z, g);
    box(0.06, 0.06, 0.06, 0x111111, -0.14, 0.7, 0.88, g); box(0.06, 0.06, 0.06, 0x111111, 0.14, 0.7, 0.88, g);
  } else {
    box(0.45, 0.5, 0.95, c, 0, 0.95, 0, g);
    box(0.2, 0.55, 0.2, c, 0, 1.3, 0.5, g);                                                              // leher
    box(0.26, 0.26, 0.4, c, 0, 1.6, 0.62, g);                                                            // kepala
    for (const s of [-1, 1]) { box(0.05, 0.45, 0.05, 0x5a3b20, s * 0.12, 1.95, 0.55, g); box(0.22, 0.04, 0.04, 0x5a3b20, s * 0.2, 2.1, 0.55, g); }   // tanduk
    for (const [x, z] of [[-.15, .35], [.15, .35], [-.15, -.35], [.15, -.35]]) box(0.1, 0.7, 0.1, 0x8a6038, x, 0.35, z, g);
    box(0.12, 0.12, 0.12, 0xffffff, 0, 1.0, -0.5, g);
  }
  return g;
}

function spawn(type, x, z) {
  const d = ANIMALS[type], group = buildModel(type);
  group.position.set(x, 0, z); scene.add(group);
  animals.push({ type, d, group, x, z, hp: d.hp, mode: 'wander', timer: rnd(0.5, 3), tx: x, tz: z, target: null, hits: 0, cool: rnd(4, 12), alert: 0, phase: Math.random() * 6 });
}
const countOf = type => animals.filter(a => a.type === type).length;

/** Munculkan hewan baru di tepi dunia (jauh dari pemain) sampai batas tiap jenis. */
export function spawnWild(all = false) {
  for (const type in ANIMALS) {
    if (countOf(type) >= ANIMALS[type].max) continue;
    if (!all && Math.random() < 0.5) continue;
    for (let tries = 0; tries < 20; tries++) {
      const x = rnd(-LIMIT, LIMIT), z = rnd(-LIMIT, LIMIT);
      if (Math.hypot(x - player.position.x, z - player.position.z) < 14 || blockedByRiver(x, z)) continue;
      if (Math.abs(x) < W / 2 + 1 && Math.abs(z) < H / 2 + 1) continue;
      spawn(type, x, z); break;
    }
  }
}

// ── Perilaku ──
/** Tile ladang berisi tanaman terdekat dari hewan. */
function nearestCrop(a) {
  let best = null, bd = 1e9;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!state.tiles[j][i].crop) continue;
    const dd = Math.hypot(tx(i) - a.x, tz(j) - a.z);
    if (dd < bd) { bd = dd; best = { kind: 'crop', i, j, x: tx(i), z: tz(j) }; }
  }
  return best;
}
function pickTarget(a) {
  const opts = [];
  if (a.d.eatsCrops) { const c = nearestCrop(a); if (c) opts.push(c); }
  if (a.d.hitsBuildings) {
    const bs = buildings.filter(b => !isBroken(b.id));
    if (bs.length) { const b = bs[Math.floor(Math.random() * bs.length)]; opts.push({ kind: 'building', b, x: b.x, z: b.z + b.r + 0.6 }); }
  }
  return opts.length ? opts[Math.floor(Math.random() * opts.length)] : null;
}
function step(a, gx, gz, speed, dt) {
  const dx = gx - a.x, dz = gz - a.z, l = Math.hypot(dx, dz);
  if (l < 0.05) return true;
  const m = Math.min(l, speed * dt), nx = a.x + dx / l * m, nz = a.z + dz / l * m;
  if (!blockedByRiver(nx, nz) && Math.abs(nx) < LIMIT && Math.abs(nz) < LIMIT) { a.x = nx; a.z = nz; }
  else a.timer = 0;   // terhalang: cari arah lain
  a.group.rotation.y = Math.atan2(dx, dz);
  a.phase += dt * speed * 4;
  return l <= m + 0.05;
}

function update(a, dt) {
  const dp = Math.hypot(a.x - player.position.x, a.z - player.position.z);
  const { d } = a;
  a.alert -= dt; a.cool -= dt;

  // Terancam: pemain terlalu dekat → kabur menjauh
  if (dp < d.fleeRange) {
    if (a.mode !== 'flee' && a.alert <= 0) { popText(new THREE.Vector3(a.x, 1.6, a.z), '❗', '#ff6b6b'); a.alert = 2; }
    a.mode = 'flee'; a.target = null; a.hits = 0;
  }
  if (a.mode === 'flee') {
    if (dp > d.fleeRange + 2.5) { a.mode = 'wander'; a.timer = 1; a.cool = rnd(3, 8); }
    else {
      const ax = a.x - player.position.x, az = a.z - player.position.z, l = Math.hypot(ax, az) || 1;
      step(a, a.x + ax / l * 5 + rnd(-1, 1), a.z + az / l * 5 + rnd(-1, 1), d.flee, dt);
    }
  } else if (a.mode === 'wander') {
    a.timer -= dt;
    if (a.timer <= 0) { a.tx = THREE.MathUtils.clamp(a.x + rnd(-4, 4), -LIMIT, LIMIT); a.tz = THREE.MathUtils.clamp(a.z + rnd(-4, 4), -LIMIT, LIMIT); a.timer = rnd(2, 4.5); }
    step(a, a.tx, a.tz, d.speed * 0.4, dt);
    if (a.cool <= 0) {
      a.target = pickTarget(a); a.cool = rnd(6, 14);
      if (a.target) a.mode = 'raid';
    }
  } else if (a.mode === 'raid') {
    const t = a.target;
    const gone = t.kind === 'crop' ? !state.tiles[t.j][t.i].crop : isBroken(t.b.id);
    if (gone) { a.mode = 'wander'; a.target = null; }
    else if (step(a, t.x, t.z, d.speed, dt)) { a.mode = 'eat'; a.timer = t.kind === 'crop' ? 2.5 : 1.2; a.hits = 0; }
  } else if (a.mode === 'eat') {
    const t = a.target;
    a.timer -= dt; a.group.position.y = Math.abs(Math.sin(a.timer * 14)) * 0.05;
    if (t.kind === 'crop' && !state.tiles[t.j][t.i].crop) { a.mode = 'wander'; a.target = null; }
    else if (a.timer <= 0) {
      if (t.kind === 'crop') {
        state.tiles[t.j][t.i].crop = null; refreshTile(t.i, t.j);
        popText(new THREE.Vector3(a.x, 1.2, a.z), d.icon + '🌱💥', '#ffb0b0'); toast(`${d.icon} ${d.name} memakan tanamanmu!`);
        a.mode = 'wander'; a.target = null;
      } else {
        damageBuilding(t.b); sfx.smash();
        popText(new THREE.Vector3(t.b.x, 2.2, t.b.z), '💥', '#ff8080');
        toast(isBroken(t.b.id) ? `🏚️ ${d.icon} merusak bangunan hingga rusak parah!` : `${d.icon} ${d.name} merusak bangunan!`);
        a.timer = 1.2;
        if (++a.hits >= 3 || isBroken(t.b.id)) { a.mode = 'wander'; a.target = null; }
      }
    }
  }
  a.group.position.x = a.x; a.group.position.z = a.z;
  if (a.mode !== 'eat') a.group.position.y = (a.mode === 'wander' && Math.hypot(a.tx - a.x, a.tz - a.z) < 0.1) ? 0 : Math.abs(Math.sin(a.phase)) * 0.12;
}

export function updateAnimals(dt) {
  for (const a of animals) update(a, dt);
  spawnTimer -= dt; if (spawnTimer <= 0) { spawnTimer = 25; spawnWild(); }
}
let spawnTimer = 5;

// ── Berburu ──
/** Hewan terdekat dari titik klik (dalam radius), atau -1. */
export function animalAt(p, r = 1.5) {
  let best = -1, bd = r;
  animals.forEach((a, k) => { const dd = Math.hypot(p.x - a.x, p.z - a.z); if (dd < bd) { bd = dd; best = k; } });
  return best;
}
export function huntAnimal(idx) {
  const a = animals[idx];
  if (Math.hypot(player.position.x - a.x, player.position.z - a.z) > HUNT_REACH) { toast('Terlalu jauh!'); return sfx.no(); }
  const wp = new THREE.Vector3(a.x, 1.3, a.z);
  sfx.chop();
  if (--a.hp > 0) { popText(wp, '🔱'); a.mode = 'flee'; return; }
  const n = 1 + (a.type === 'boar' && Math.random() < 0.4 ? 1 : 0);
  state.crops[a.d.drop] += n;
  scene.remove(a.group); animals.splice(idx, 1);
  sfx.fell(); popText(wp, '+' + n + ' ' + { rabbit: '🥩', boar: '🍖', deer: '🥓' }[a.type], '#fff');
  addXp(a.d.xp, wp); save();
}

export function initAnimals() { spawnWild(true); }

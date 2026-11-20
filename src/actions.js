// Aksi alat di tile ladang: cangkul, siram, tanam, panen
import * as THREE from 'three';
import { REACH, TOOLS, CROPS, XP, ORES } from './config.js';
import { state, save } from './state.js';
import { player } from './player.js';
import { tx, tz, refreshTile, trees, rocks, ores, setOreMined, setTreeFelled, setRockBroken, shakeTree } from './world/index.js';
import { takeSeed } from './inventory.js';
import { sfx } from './audio.js';
import { addXp } from './progress.js';
import { toast, popText, buildHotbar } from './ui.js';

export function useTool(i, j) {
  const t = state.tiles[j][i];
  const wp = new THREE.Vector3(tx(i), 0.6, tz(j));
  if (Math.hypot(player.position.x - wp.x, player.position.z - wp.z) > REACH) { toast('Terlalu jauh!'); return sfx.no(); }
  const tool = TOOLS[state.tool];

  // Panen bisa dengan alat apa saja jika tanaman matang & alat = tangan
  if (tool.id === 'hoe') {
    if (!t.soil) { t.soil = true; sfx.dig(); addXp(XP.till); }
    else if (t.crop) { t.crop = null; t.wet = t.wet; sfx.dig(); toast('Tanaman dicabut'); }
    else { toast('Tanah sudah digemburkan'); return sfx.no(); }
  } else if (tool.id === 'water') {
    if (!t.soil) { toast('Cangkul dulu tanahnya'); return sfx.no(); }
    if (t.wet) return;
    t.wet = true; sfx.water(); addXp(XP.water);
    popText(wp, '💧');
  } else if (tool.id === 'plant') {
    if (!t.soil) { toast('Cangkul dulu tanahnya'); return sfx.no(); }
    if (t.crop) { toast('Sudah ada tanaman'); return sfx.no(); }
    if (!takeSeed(state.seed)) { toast('Benih habis — beli di Toko'); return sfx.no(); }
    t.crop = { type: state.seed, prog: 0 }; sfx.plant(); buildHotbar(); addXp(XP.plant);
  } else if (tool.id === 'hand') {
    if (!t.crop) { toast('Tidak ada yang dipanen'); return sfx.no(); }
    const c = CROPS[t.crop.type];
    if (t.crop.prog < c.grow) { toast('Belum matang'); return sfx.no(); }
    const type = t.crop.type; state.crops[type]++; t.crop = null; sfx.harvest();
    popText(wp, '+1 ' + c.icon, '#fff'); addXp(XP.harvest[type], wp);
  }
  refreshTile(i, j); save();
}

/** Tebang pohon: pukul beberapa kali, jatuh jadi kayu; tumbuh lagi beberapa hari kemudian. */
export function chopTree(idx) {
  const t = trees[idx];
  if (Math.hypot(player.position.x - t.x, player.position.z - t.z) > REACH) { toast('Terlalu jauh!'); return sfx.no(); }
  const wp = new THREE.Vector3(t.x, 2, t.z);
  shakeTree(t); sfx.chop();
  if (--t.hp > 0) return popText(wp, '🪓');
  const n = 2 + Math.floor(Math.random() * 2);
  state.crops.wood += n; state.felled[idx] = state.day;
  setTreeFelled(t, true); sfx.fell(); popText(wp, '+' + n + ' 🪵', '#fff'); addXp(XP.chop, wp);
  save();
}

/** Hancurkan batu: pukul beberapa kali, pecah jadi batu; muncul lagi beberapa hari kemudian. */
export function smashRock(idx) {
  const r = rocks[idx];
  if (Math.hypot(player.position.x - r.x, player.position.z - r.z) > REACH) { toast('Terlalu jauh!'); return sfx.no(); }
  const wp = new THREE.Vector3(r.x, 1, r.z);
  shakeTree(r); sfx.smash();
  if (--r.hp > 0) return popText(wp, '🔨');
  const n = 1 + Math.floor(Math.random() * 2);
  state.crops.stone += n; state.broken[idx] = state.day;
  setRockBroken(r, true); sfx.crumble(); popText(wp, '+' + n + ' 🪨', '#fff'); addXp(XP.smash, wp);
  save();
}

/** Tambang bijih dengan Beliung: butuh level tertentu, pukul beberapa kali; terisi lagi beberapa hari kemudian. */
export function mineOre(idx) {
  const o = ores[idx], d = ORES[o.type];
  if (Math.hypot(player.position.x - o.x, player.position.z - o.z) > REACH) { toast('Terlalu jauh!'); return sfx.no(); }
  if (state.level < d.level) { toast(`🔒 ${d.icon} ${d.name} butuh Level ${d.level}`); return sfx.no(); }
  const wp = new THREE.Vector3(o.x, 1, o.z);
  shakeTree(o); sfx.smash();
  if (--o.hp > 0) return popText(wp, '⚒️');
  const n = 1 + (Math.random() < 0.3 ? 1 : 0);
  state.crops[o.type] += n; state.mined[idx] = state.day;
  setOreMined(o, true); sfx.crumble(); popText(wp, '+' + n + ' ' + d.icon, '#fff'); addXp(XP.mine[o.type], wp);
  save();
}

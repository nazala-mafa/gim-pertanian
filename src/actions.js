// Aksi alat di tile ladang: cangkul, siram, tanam, panen
import * as THREE from 'three';
import { REACH, TOOLS, CROPS } from './config.js';
import { state, save } from './state.js';
import { player } from './player.js';
import { tx, tz, refreshTile } from './world/index.js';
import { sfx } from './audio.js';
import { toast, popText, buildHotbar } from './ui.js';

export function useTool(i, j) {
  const t = state.tiles[j][i];
  const wp = new THREE.Vector3(tx(i), 0.6, tz(j));
  if (Math.hypot(player.position.x - wp.x, player.position.z - wp.z) > REACH) { toast('Terlalu jauh!'); return sfx.no(); }
  const tool = TOOLS[state.tool];

  // Panen bisa dengan alat apa saja jika tanaman matang & alat = tangan
  if (tool.id === 'hoe') {
    if (!t.soil) { t.soil = true; sfx.dig(); }
    else if (t.crop) { t.crop = null; t.wet = t.wet; sfx.dig(); toast('Tanaman dicabut'); }
    else { toast('Tanah sudah digemburkan'); return sfx.no(); }
  } else if (tool.id === 'water') {
    if (!t.soil) { toast('Cangkul dulu tanahnya'); return sfx.no(); }
    if (t.wet) return;
    t.wet = true; sfx.water();
    popText(wp, '💧');
  } else if (tool.seed) {
    if (!t.soil) { toast('Cangkul dulu tanahnya'); return sfx.no(); }
    if (t.crop) { toast('Sudah ada tanaman'); return sfx.no(); }
    if (state.seeds[tool.id] < 1) { toast('Benih habis — beli di Toko'); return sfx.no(); }
    state.seeds[tool.id]--; t.crop = { type: tool.id, prog: 0 }; sfx.plant(); buildHotbar();
  } else if (tool.id === 'hand') {
    if (!t.crop) { toast('Tidak ada yang dipanen'); return sfx.no(); }
    const c = CROPS[t.crop.type];
    if (t.crop.prog < c.grow) { toast('Belum matang'); return sfx.no(); }
    state.crops[t.crop.type]++; t.crop = null; sfx.harvest();
    popText(wp, '+1 ' + c.icon, '#fff');
  }
  refreshTile(i, j); save();
}

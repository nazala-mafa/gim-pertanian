// Input: keyboard, mouse (klik & klik-tahan), kursor tile
import * as THREE from 'three';
import { renderer, camera, scene } from './engine.js';
import { W, H, REACH, TOOLS, CROPS } from './config.js';
import { state } from './state.js';
import { player } from './player.js';
import { buildings, nearestBuilding, tx, tz, trees, rocks, ores } from './world/index.js';
import { cycleSeed } from './inventory.js';
import { sfx } from './audio.js';
import { toast, buildHotbar, openPanel, closePanel, ui } from './ui.js';
import { useTool, chopTree, smashRock, mineOre } from './actions.js';
import { fishClick } from './fishing.js';
import { animals, animalAt, huntAnimal } from './animals.js';
import { flags } from './state.js';

export const keys = {};

// kursor tile
const cursor = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 1), new THREE.MeshBasicMaterial({ color: 0x66ff88, transparent: true, opacity: 0.45 }));
cursor.visible = false; scene.add(cursor);

const mouse = new THREE.Vector2();
const ray = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hit = new THREE.Vector3();
let hoverTile = null;
let holding = false, lastKey = '';   // klik-tahan: aksi otomatis tiap tile baru yang dilewati kursor

const panelFor = b => b.id;   // id bangunan = id panel: shop | stall | workshop | smelter

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k >= '1' && k <= String(TOOLS.length)) { state.tool = +k - 1; buildHotbar(); }
  if (k === 'escape') closePanel();
  if (k === 'q' && !ui.panel) { cycleSeed(); buildHotbar(); toast('Benih: ' + CROPS[state.seed].name); }
  if (k === 'i') { if (ui.panel === 'inventory') closePanel(); else if (!ui.panel) openPanel('inventory'); }
  if (k === 'p') { if (ui.panel === 'progress') closePanel(); else if (!ui.panel) openPanel('progress'); }
  if (k === 'e') {
    const near = nearestBuilding(player.position);
    if (ui.panel) closePanel();
    else if (near) openPanel(panelFor(near));
  }
  if (e.key.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('pointerup', () => { holding = false; });
addEventListener('blur', () => { holding = false; });

const setMouse = e => mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
renderer.domElement.addEventListener('pointermove', setMouse);
renderer.domElement.addEventListener('pointerdown', e => {
  if (ui.panel) return;
  setMouse(e);
  ray.setFromCamera(mouse, camera);
  if (!ray.ray.intersectPlane(plane, hit)) return;
  // klik bangunan
  for (const b of buildings) {
    if (Math.hypot(hit.x - b.x, hit.z - b.z) < b.r + 0.6) {
      if (Math.hypot(player.position.x - b.x, player.position.z - b.z) < b.r + 3.2) openPanel(panelFor(b));
      else { toast('Dekati bangunan dulu'); sfx.no(); }
      return;
    }
  }
  if (TOOLS[state.tool].id === 'rod') return fishClick(hit);
  if (TOOLS[state.tool].id === 'hammer') {
    let best = -1, bd = 1.4;
    rocks.forEach((r, k) => { const d = r.group.visible ? Math.hypot(hit.x - r.x, hit.z - r.z) : 9; if (d < bd) { bd = d; best = k; } });
    if (best >= 0) smashRock(best); else toast('Klik batu untuk menghancurkan');
    return;
  }
  if (TOOLS[state.tool].id === 'spear') {
    const k = animalAt(hit, 1.8);
    if (k >= 0) huntAnimal(k); else toast(animals.length ? 'Klik hewan untuk diburu' : 'Tidak ada hewan di sekitar');
    return;
  }
  if (TOOLS[state.tool].id === 'pick') {
    let best = -1, bd = 1.4;
    ores.forEach((o, k) => { const d = o.group.visible ? Math.hypot(hit.x - o.x, hit.z - o.z) : 9; if (d < bd) { bd = d; best = k; } });
    if (best >= 0) mineOre(best); else toast('Klik bijih di area tambang');
    return;
  }
  if (TOOLS[state.tool].id === 'axe') {
    let best = -1, bd = 1.6;
    trees.forEach((t, k) => { const d = t.group.visible ? Math.hypot(hit.x - t.x, hit.z - t.z) : 9; if (d < bd) { bd = d; best = k; } });
    if (best >= 0) chopTree(best); else toast('Klik pohon untuk menebang');
    return;
  }
  if (hoverTile) {
    holding = true; lastKey = hoverTile.i + ',' + hoverTile.j;
    useTool(hoverTile.i, hoverTile.j);
  }
});

/** Dipanggil tiap frame: perbarui tile di bawah kursor dan jalankan aksi klik-tahan. */
export function updateInput() {
  ray.setFromCamera(mouse, camera);
  hoverTile = null; cursor.visible = false;
  if (ui.panel || ['rod', 'axe', 'hammer', 'pick', 'spear'].includes(TOOLS[state.tool].id) || !ray.ray.intersectPlane(plane, hit)) return;
  const i = Math.round(hit.x + (W - 1) / 2), j = Math.round(hit.z + (H - 1) / 2);
  if (i < 0 || i >= W || j < 0 || j >= H) return;
  hoverTile = { i, j };
  cursor.visible = true; cursor.position.set(tx(i), 0.12, tz(j));
  const inRange = Math.hypot(player.position.x - tx(i), player.position.z - tz(j)) <= REACH;
  cursor.material.color.set(inRange ? 0x66ff88 : 0xff5a5a);
  const key = i + ',' + j;
  if (holding && key !== lastKey) {
    lastKey = key; flags.quiet = true; useTool(i, j); flags.quiet = false;
  }
}

// Titik masuk: siklus hari, loop utama, dan perakitan modul
import { renderer, scene, camera, CAM_OFFSET } from './engine.js';
import { DAY_LEN, REGROW_DAYS, ROCK_REGROW_DAYS, ORE_REGROW_DAYS } from './config.js';
import { state, flags, save } from './state.js';
import { player, updatePlayer } from './player.js';
import { trees, rocks, ores, setTreeFelled, setRockBroken, setOreMined, refreshAll, growCrops, updateWorld, nearestBuilding, refreshBuildings } from './world/index.js';
import { updateWeather } from './weather.js';
import { updateFishing } from './fishing.js';
import { updateAnimals, initAnimals, spawnWild } from './animals.js';
import { keys, updateInput } from './input.js';
import { $, ui, toast, buildHotbar, updateHud, updateHint, renderPanel, openPanel } from './ui.js';
import * as THREE from 'three';

// ── Siklus hari ──
function newDay() {
  state.day++; state.t = 0;
  state.rain = Math.random() < 0.2;
  for (const k in state.mult) state.mult[k] = +(0.75 + Math.random() * 0.6).toFixed(2);
  for (const row of state.tiles) for (const t of row) t.wet = state.rain && t.soil;
  for (const k in state.felled) if (state.day - state.felled[k] >= REGROW_DAYS) { delete state.felled[k]; setTreeFelled(trees[k], false); }
  for (const k in state.broken) if (state.day - state.broken[k] >= ROCK_REGROW_DAYS) { delete state.broken[k]; setRockBroken(rocks[k], false); }
  for (const k in state.mined) if (state.day - state.mined[k] >= ORE_REGROW_DAYS) { delete state.mined[k]; setOreMined(ores[k], false); }
  spawnWild();
  refreshAll(); updateHud(); save();
  toast(state.rain ? '🌧️ Hujan! Semua tanah tersiram otomatis' : 'Hari ' + state.day + ' dimulai');
  if (ui.panel) renderPanel();
}

function endDay() {
  if (flags.sleeping) return;
  flags.sleeping = true;
  const f = $('fade'); f.textContent = '🌙 Tidur…'; f.style.opacity = 1;
  setTimeout(() => { newDay(); f.style.opacity = 0; flags.sleeping = false; }, 1200);
}

// ── Loop ──
const clock = new THREE.Clock();
let saveTimer = 0, hudTimer = 0;

function update(dt) {
  updatePlayer(dt, keys, !ui.panel && !flags.sleeping);

  if (!flags.sleeping) {
    state.t += dt / DAY_LEN;
    growCrops(dt);
    if (state.t >= 1) endDay();
  }

  const now = performance.now() / 1000;
  updateWorld(dt, now);
  updateFishing(dt, now);
  if (!flags.sleeping) updateAnimals(dt);
  updateWeather(dt, player.position);
  updateHint(nearestBuilding(player.position));
  updateInput();

  // kamera mengikuti pemain
  camera.position.lerp(player.position.clone().add(CAM_OFFSET), Math.min(1, dt * 5));
  camera.lookAt(camera.position.x - CAM_OFFSET.x, 0, camera.position.z - CAM_OFFSET.z);

  saveTimer += dt; if (saveTimer > 10) { saveTimer = 0; save(); }
  hudTimer += dt; if (hudTimer > 0.25) { hudTimer = 0; updateHud(); }
}

function loop() {
  requestAnimationFrame(loop);
  update(Math.min(clock.getDelta(), 0.05));
  renderer.render(scene, camera);
}

for (const k in state.felled) if (trees[k]) setTreeFelled(trees[k], true);
for (const k in state.broken) if (rocks[k]) setRockBroken(rocks[k], true);
for (const k in state.mined) if (ores[k]) setOreMined(ores[k], true);
refreshBuildings(); initAnimals();
buildHotbar(); updateHud();
camera.position.copy(player.position).add(CAM_OFFSET);
if (state.day === 1 && state.money === 50) toast('Selamat datang! Pilih 1 (Cangkul), klik tanah di ladang');
loop();
window.__game = { state, player, refreshAll, save, openPanel };   // untuk debugging di konsol

// Mekanik memancing: joran, pelampung, benang, dan alur lempar → gigitan → tangkap
import * as THREE from 'three';
import { scene, mat } from './engine.js';
import { TOOLS, FISH, XP } from './config.js';
import { state, save } from './state.js';
import { player, pose } from './player.js';
import { isWater } from './world/index.js';
import { sfx } from './audio.js';
import { addXp } from './progress.js';
import { toast, popText, ui, renderPanel } from './ui.js';

const rod = new THREE.Group();
const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 1.4, 6), mat(0x8a5a33));
stick.position.set(0, 0.7 * Math.cos(1.0), 0.7 * Math.sin(1.0)); stick.rotation.x = 1.0;
const rodTip = new THREE.Object3D(); rodTip.position.y = 0.7; stick.add(rodTip);
rod.add(stick); rod.position.set(0.33, 0.7, 0.15); rod.visible = false; player.add(rod);
const bobber = new THREE.Group();
{
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  bobber.add(top, bot);
}
bobber.visible = false; scene.add(bobber);
const lineGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(6, 3));
const fishLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xffffff }));
fishLine.frustumCulled = false; fishLine.visible = false; scene.add(fishLine);
const splash = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.22, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
splash.rotation.x = -Math.PI / 2; scene.add(splash);
let splashLife = 0;

let fishing = null;   // {phase:'wait'|'bite', t, x, z}
function stopFishing(msg) {
  fishing = null; bobber.visible = false; fishLine.visible = false;
  if (msg) toast(msg);
}
export function fishClick(p) {
  if (fishing) {
    if (fishing.phase === 'bite') catchFish();
    else { stopFishing('Terlalu cepat — ikannya kabur'); sfx.no(); }
    return;
  }
  if (!isWater(p.x, p.z)) { toast('Lemparkan kail ke sungai'); return sfx.no(); }
  if (Math.hypot(player.position.x - p.x, player.position.z - p.z) > 6) { toast('Terlalu jauh dari sungai'); return sfx.no(); }
  fishing = { phase: 'wait', t: (2 + Math.random() * 4) * (state.rain ? 0.6 : 1), x: p.x, z: p.z };
  pose.facing = Math.atan2(p.x - player.position.x, p.z - player.position.z);
  bobber.position.set(p.x, 0.05, p.z); bobber.visible = true; fishLine.visible = true;
  splash.position.set(p.x, 0.08, p.z); splashLife = 0.6;
  sfx.water(); toast('Menunggu ikan menyambar…');
}
function catchFish() {
  let tot = 0; for (const k in FISH) tot += FISH[k].w * (k === 'koi' && state.rain ? 2 : 1);
  let r = Math.random() * tot, pick = 'nila';
  for (const k in FISH) { r -= FISH[k].w * (k === 'koi' && state.rain ? 2 : 1); if (r <= 0) { pick = k; break; } }
  const f = FISH[pick];
  state.crops[pick]++; sfx.harvest();
  popText(bobber.position.clone().setY(0.8), '+1 ' + f.icon, '#fff');
  addXp(pick === 'koi' ? XP.koi : XP.fish, bobber.position.clone().setY(1.2));
  toast(`Dapat ${f.name}! ${f.icon}` + (pick === 'koi' ? ' Langka!' : ''));
  stopFishing(); save(); if (ui.panel) renderPanel();
}
export function updateFishing(dt, now) {
  const isRod = TOOLS[state.tool].id === 'rod';
  rod.visible = isRod;
  if (fishing && (!isRod || Math.hypot(player.position.x - fishing.x, player.position.z - fishing.z) > 8)) stopFishing('Pancing ditarik');
  if (splashLife > 0) {
    splashLife -= dt; const k = 1 - splashLife / 0.6;
    splash.scale.setScalar(1 + k * 3); splash.material.opacity = Math.max(0, 0.8 * (1 - k));
  }
  if (!fishing) return;
  fishing.t -= dt;
  if (fishing.phase === 'wait' && fishing.t <= 0) {
    fishing = { ...fishing, phase: 'bite', t: 1.3 };
    splash.position.set(fishing.x, 0.08, fishing.z); splashLife = 0.6;
    popText(bobber.position.clone().setY(0.8), '❗', '#ff5a4d'); sfx.plant(); toast('Ikan menyambar! Klik sekarang!');
  } else if (fishing.phase === 'bite' && fishing.t <= 0) { stopFishing('Ikannya kabur…'); sfx.no(); return; }
  bobber.position.y = fishing.phase === 'bite' ? -0.01 + Math.sin(now * 35) * 0.03 : 0.05 + Math.sin(now * 3) * 0.015;
  const a = lineGeo.attributes.position, tip = new THREE.Vector3();
  rodTip.getWorldPosition(tip);
  a.setXYZ(0, tip.x, tip.y, tip.z); a.setXYZ(1, bobber.position.x, bobber.position.y + 0.05, bobber.position.z);
  a.needsUpdate = true;
}

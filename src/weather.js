// Langit, pencahayaan sesuai waktu, dan hujan
import * as THREE from 'three';
import { scene, sun, hemi } from './engine.js';
import { state } from './state.js';

const RAIN_N = 700;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(RAIN_N * 3);
for (let n = 0; n < RAIN_N; n++) { rainPos[n * 3] = (Math.random() - .5) * 40; rainPos[n * 3 + 1] = Math.random() * 18; rainPos[n * 3 + 2] = (Math.random() - .5) * 40; }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainPts = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xaad4ff, size: 0.12 }));
rainPts.visible = false; rainPts.frustumCulled = false; scene.add(rainPts);

const dayCol = new THREE.Color(0x9bd7f0), duskCol = new THREE.Color(0xf29a62), nightCol = new THREE.Color(0x1a1f4a), rainCol = new THREE.Color(0x7d8b99);
const tmpCol = new THREE.Color();

export function updateWeather(dt, playerPos) {
  // langit & cahaya
  const t = state.t;
  const base = tmpCol.copy(dayCol);
  if (t > 0.7) base.lerp(duskCol, Math.min(1, (t - 0.7) / 0.15));
  if (t > 0.85) base.lerp(nightCol, Math.min(1, (t - 0.85) / 0.15));
  if (state.rain) base.lerp(rainCol, 0.65);
  scene.background.copy(base); scene.fog.color.copy(base);
  const bright = (t > 0.7 ? 1 - Math.min(1, (t - 0.7) / 0.3) * 0.65 : 1) * (state.rain ? 0.75 : 1);
  sun.intensity = 1.5 * bright; hemi.intensity = 0.9 * (0.45 + 0.55 * bright);
  sun.position.set(8 - t * 16, 16, 6);
  sun.color.set(t > 0.7 ? 0xffa060 : 0xfff2d0);

  // hujan
  rainPts.visible = state.rain;
  if (state.rain) {
    const a = rainGeo.attributes.position;
    for (let n = 0; n < RAIN_N; n++) {
      a.array[n * 3 + 1] -= dt * 18;
      if (a.array[n * 3 + 1] < 0) a.array[n * 3 + 1] = 18;
    }
    a.needsUpdate = true;
    rainPts.position.set(playerPos.x, 0, playerPos.z);
  }
}

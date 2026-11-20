// Area tambang (barat): gundukan batu + gua + bijih yang bisa ditambang dengan Beliung
import * as THREE from 'three';
import { scene, mat, box } from '../engine.js';
import { ORES } from '../config.js';
import { solids } from './scenery.js';

export const ores = [];   // {x,z,type,group,solid,r0,hp}
const MX = -21, MZ = 2;   // pusat area tambang

// lantai batu + gundukan gunung + mulut gua
{
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 24), mat(0x8c8a84));
  floor.rotation.x = -Math.PI / 2; floor.position.set(MX, 0.012, MZ); floor.receiveShadow = true; scene.add(floor);
  const hill = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2), mat(0x6f6e6a));
  hill.scale.set(1.2, 1, 1.2); hill.position.set(MX - 10, 1.6, MZ); hill.castShadow = true; scene.add(hill);
  box(1.8, 2.0, 0.6, 0x1b1a1a, MX - 5.2, 1.0, MZ, scene);                       // mulut gua
  box(0.25, 2.3, 0.35, 0x8a6038, MX - 5.3, 1.15, MZ - 1.1, scene); box(0.25, 2.3, 0.35, 0x8a6038, MX - 5.3, 1.15, MZ + 1.1, scene);
  box(0.25, 0.25, 2.5, 0x8a6038, MX - 5.3, 2.3, MZ, scene);                      // bingkai kayu
  solids.push({ x: MX - 10, z: MZ, r: 4.4 });
}

function addOre(x, z, type) {
  const d = ORES[type], g = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55), mat(0x77767a));
  rock.scale.y = 0.75; rock.position.y = 0.35; rock.castShadow = true; g.add(rock);
  for (let k = 0; k < 4; k++) {   // serpihan bijih berwarna di permukaan
    const a = k * 1.7 + x, c = box(0.22, 0.22, 0.22, d.color, Math.cos(a) * 0.36, 0.45 + (k % 2) * 0.18, Math.sin(a) * 0.36, g);
    c.rotation.set(a, a * 2, 0);
    if (type === 'gem' || type === 'gold') c.material = new THREE.MeshLambertMaterial({ color: d.color, emissive: d.color, emissiveIntensity: 0.35 });
  }
  g.position.set(x, 0, z); scene.add(g);
  const solid = { x, z, r: 0.55 };
  solids.push(solid);
  ores.push({ x, z, type, group: g, solid, r0: solid.r, hp: d.hits });
}
// tata letak tetap (indeks stabil untuk save): bijih umum dekat pintu, langka makin dalam
[[-19, -1.5, 'coal'], [-18.5, 1, 'coal'], [-19.2, 4.5, 'coal'], [-21, -3, 'coal'],
 [-22.5, 6, 'copper'], [-20.5, 7, 'copper'], [-24, -2.5, 'copper'],
 [-23.5, 0, 'iron'], [-25, 4, 'iron'],
 [-24.5, 7.5, 'gold'], [-23, -5, 'gold'],
 [-26.5, 5.5, 'gem']].forEach(a => addOre(...a));

/** Tampilkan/sembunyikan bijih (habis ditambang = hilang & tidak menghalangi). */
export function setOreMined(o, mined) {
  o.group.visible = !mined;
  o.solid.r = mined ? 0 : o.r0;
  if (!mined) o.hp = ORES[o.type].hits;
}

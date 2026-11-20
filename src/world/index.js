// Dunia statis — titik masuk yang menggabungkan semua bagian
import { updateRiver } from './river.js';
import { updateFarm } from './farm.js';

export { riverC, isWater, blockedByRiver } from './river.js';
export { tx, tz, refreshTile, refreshAll, growCrops } from './farm.js';
export { solids, trees, rocks, setTreeFelled, setRockBroken, shakeTree } from './scenery.js';
export { ores, setOreMined } from './mine.js';
export { buildings, nearestBuilding, hpOf, isBroken, damageFrac, damageBuilding, repairBuilding, refreshBuildings } from './buildings.js';

export function updateWorld(dt, now) {
  updateFarm(now);
  updateRiver(dt);
}

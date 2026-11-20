// Dunia statis — titik masuk yang menggabungkan semua bagian
import { updateRiver } from './river.js';
import { updateFarm } from './farm.js';

export { riverC, isWater, blockedByRiver } from './river.js';
export { tx, tz, refreshTile, refreshAll, growCrops } from './farm.js';
export { solids } from './scenery.js';
export { buildings, nearestBuilding } from './buildings.js';

export function updateWorld(dt, now) {
  updateFarm(now);
  updateRiver(dt);
}

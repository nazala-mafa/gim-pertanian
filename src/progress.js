// Level, EXP, dan target berkelanjutan (target makin besar seiring level)
import { CROPS, xpNeed, questFor } from './config.js';
import { state } from './state.js';
import { sfx } from './audio.js';
import { toast, popText, updateHud } from './ui.js';

/** Tambah EXP; naik level otomatis (bisa lebih dari satu kali). pos opsional untuk teks melayang. */
export function addXp(n, pos) {
  if (n <= 0) return;
  state.xp += n;
  if (pos) popText(pos, '+' + n + ' XP', '#8fe3ff');
  let up = false;
  while (state.xp >= xpNeed(state.level)) { state.xp -= xpNeed(state.level); state.level++; up = true; }
  if (up) {
    const unlocked = Object.values(CROPS).filter(c => c.level === state.level).map(c => c.icon + ' ' + c.name);
    toast(`⭐ Naik ke Level ${state.level}!` + (unlocked.length ? ' Benih baru: ' + unlocked.join(', ') : ''));
    sfx.harvest();
  }
  updateHud();
}

/** Catat pemasukan dari penjualan; selesaikan target jika tercapai lalu mulai target berikutnya. */
export function addEarned(n) {
  state.quest.earned += n;
  let q = questFor(state.level);
  while (state.quest.earned >= q.goal) {
    state.quest.earned -= q.goal;
    state.money += q.coins; state.quest.done++;
    toast(`🎯 Target selesai! +🪙 ${q.coins} · +${q.xp} XP`);
    sfx.coin();
    addXp(q.xp);
    q = questFor(state.level);
  }
  updateHud();
}

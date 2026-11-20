// HUD, hotbar, toast, teks melayang, dan panel toko / lapak
import { camera } from './engine.js';
import { CROPS, ITEMS, TOOLS, DAY_LEN, GOAL } from './config.js';
import { state, flags, save } from './state.js';
import { sfx } from './audio.js';

export const $ = id => document.getElementById(id);
export const ui = { panel: null };   // 'shop' | 'stall' | null

export function toast(msg) {
  if (flags.quiet) return;
  const el = $('toast'); el.textContent = msg; el.style.opacity = 1;
  clearTimeout(toast.t); toast.t = setTimeout(() => el.style.opacity = 0, 1600);
}
export function popText(pos, text, color = '#fff') {
  const v = pos.clone().project(camera);
  const el = document.createElement('div');
  el.className = 'pop'; el.textContent = text; el.style.color = color;
  el.style.left = (v.x * .5 + .5) * innerWidth + 'px';
  el.style.top = (-v.y * .5 + .5) * innerHeight + 'px';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1000);
}

export function buildHotbar() {
  $('hotbar').innerHTML = TOOLS.map((t, k) => {
    const cnt = t.seed ? state.seeds[t.id] : '';
    return `<div class="slot ${k === state.tool ? 'sel' : ''}" data-k="${k}">
      <span class="key">${k + 1}</span><span class="ic">${t.icon}</span><span class="nm">${t.seed ? 'Benih ' : ''}${t.name}</span>
      ${t.seed ? `<span class="cnt">${cnt}</span>` : ''}</div>`;
  }).join('');
}
$('hotbar').addEventListener('click', e => {
  const s = e.target.closest('.slot'); if (s) { state.tool = +s.dataset.k; buildHotbar(); }
});
export function updateHud() {
  $('money').textContent = '🪙 ' + state.money;
  $('day').textContent = 'Hari ' + state.day;
  const mins = Math.floor(6 * 60 + state.t * 16 * 60);   // 06:00 → 22:00
  $('clock').textContent = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
  $('weather').textContent = state.rain ? '🌧️ Hujan' : '☀️ Cerah';
}
export function gainMoney(n, pos) {
  state.money += n; updateHud();
  if (pos) popText(pos, (n >= 0 ? '+' : '') + n + ' 🪙', '#ffd84d');
  if (!state.won && state.money >= GOAL) {
    state.won = true;
    toast('🎉 Selamat! Kamu sudah mengumpulkan ' + GOAL + ' koin — lanjut bermain sesukamu!');
  }
}

// ── Panel toko / lapak ──
export function openPanel(id) { ui.panel = id; renderPanel(); $('panel').style.display = 'flex'; }
export function closePanel() { ui.panel = null; $('panel').style.display = 'none'; }
$('panel').addEventListener('click', e => { if (e.target === $('panel')) closePanel(); });
const trend = m => m > 1.05 ? '📈' : m < 0.95 ? '📉' : '➖';
export function renderPanel() {
  if (!ui.panel) return;
  const box = $('panelBox');
  if (ui.panel === 'shop') {
    box.innerHTML = `<h2>🏪 Toko Benih</h2><div class="sub">Uangmu: 🪙 ${state.money}</div>` +
      Object.entries(CROPS).map(([k, c]) => `<div class="row"><span class="ic">${c.icon}</span>
        <div class="info">Benih ${c.name}<small>🪙 ${c.seed} · tumbuh ±${(c.grow / DAY_LEN).toFixed(1)} hari disiram · jual 🪙 ${c.price}</small></div>
        <span>x${state.seeds[k]}</span>
        <button data-buy="${k}" data-n="1" ${state.money < c.seed ? 'disabled' : ''}>Beli 1</button>
        <button data-buy="${k}" data-n="5" ${state.money < c.seed * 5 ? 'disabled' : ''}>x5</button></div>`).join('') +
      `<div style="text-align:right;margin-top:12px"><button class="ghost" id="closeP">Tutup (Esc)</button></div>`;
  } else {
    const any = Object.values(state.crops).some(n => n > 0);
    box.innerHTML = `<h2>🧺 Lapak Jual</h2><div class="sub">Harga berubah tiap hari · Uangmu: 🪙 ${state.money}</div>` +
      Object.entries(ITEMS).map(([k, c]) => {
        const p = Math.round(c.price * state.mult[k]);
        return `<div class="row"><span class="ic">${c.icon}</span>
        <div class="info">${c.name} ${trend(state.mult[k])}<small>Harga hari ini 🪙 ${p} (normal ${c.price})</small></div>
        <span>x${state.crops[k]}</span>
        <button data-sell="${k}" data-n="1" ${state.crops[k] < 1 ? 'disabled' : ''}>Jual 1</button>
        <button data-sell="${k}" data-n="all" ${state.crops[k] < 1 ? 'disabled' : ''}>Semua</button></div>`;
      }).join('') +
      `<div style="text-align:right;margin-top:12px">${any ? '<button id="sellAll">Jual semuanya</button> ' : ''}<button class="ghost" id="closeP">Tutup (Esc)</button></div>`;
  }
}
$('panelBox').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'closeP') return closePanel();
  if (b.id === 'sellAll') { for (const k in ITEMS) sell(k, 'all'); return; }
  if (b.dataset.buy) {
    const k = b.dataset.buy, n = +b.dataset.n, c = CROPS[k];
    if (state.money >= c.seed * n) { state.money -= c.seed * n; state.seeds[k] += n; sfx.coin(); }
  }
  if (b.dataset.sell) sell(b.dataset.sell, b.dataset.n);
  updateHud(); buildHotbar(); renderPanel(); save();
});
function sell(k, n) {
  const qty = n === 'all' ? state.crops[k] : Math.min(+n, state.crops[k]);
  if (qty < 1) return;
  const total = qty * Math.round(ITEMS[k].price * state.mult[k]);
  state.crops[k] -= qty; gainMoney(total); sfx.coin();
  updateHud(); renderPanel(); save();
}

export function updateHint(building) {
  const hint = $('hint');
  if (building && !ui.panel) {
    hint.style.display = 'block';
    hint.textContent = '[E] ' + (building.id === 'shop' ? 'Buka Toko Benih' : 'Buka Lapak Jual');
  } else hint.style.display = 'none';
}

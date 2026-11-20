// HUD, hotbar, toast, teks melayang, dan panel toko / lapak
import { camera } from './engine.js';
import { CROPS, ITEMS, FURNITURE, SMELTED, TOOLS, DAY_LEN, SAVE_KEY, xpNeed, questFor, XP, BUILDING_NAMES, BUILDING_HP, repairCost } from './config.js';
import { hpOf, isBroken, damageFrac, repairBuilding } from './world/index.js';
import { state, flags, save } from './state.js';
import { sfx } from './audio.js';
import { addXp, addEarned } from './progress.js';
import { canCraft, craft, costOf } from './crafting.js';
import { seedCount, addSeed, selectSeed } from './inventory.js';

export const $ = id => document.getElementById(id);
export const ui = { panel: null };   // 'shop' | 'stall' | 'workshop' | 'smelter' | 'inventory' | null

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
    const sd = t.id === 'plant' ? CROPS[state.seed] : null;   // alat Tanam menampilkan benih terpilih
    return `<div class="slot ${k === state.tool ? 'sel' : ''}" data-k="${k}">
      <span class="key">${k + 1}</span><span class="ic">${sd ? sd.icon : t.icon}</span><span class="nm">${sd ? 'Tanam ' + sd.name : t.name}</span>
      ${sd ? `<span class="cnt">${seedCount(state.seed)}</span>` : ''}</div>`;
  }).join('');
}
$('hotbar').addEventListener('click', e => {
  const s = e.target.closest('.slot'); if (s) { state.tool = +s.dataset.k; buildHotbar(); }
});
export function updateHud() {
  $('money').textContent = '🪙 ' + state.money;
  $('lvTxt').textContent = '⭐ Lv ' + state.level;
  $('xpFill').style.width = Math.min(100, state.xp / xpNeed(state.level) * 100) + '%';
  $('day').textContent = 'Hari ' + state.day;
  const mins = Math.floor(6 * 60 + state.t * 16 * 60);   // 06:00 → 22:00
  $('clock').textContent = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
  $('weather').textContent = state.rain ? '🌧️ Hujan' : '☀️ Cerah';
}
export function gainMoney(n, pos) {
  state.money += n; updateHud();
  if (pos) popText(pos, (n >= 0 ? '+' : '') + n + ' 🪙', '#ffd84d');
}

// ── Panel toko / lapak ──
export function openPanel(id) { ui.panel = id; renderPanel(); $('panel').style.display = 'flex'; }
export function closePanel() { ui.panel = null; $('panel').style.display = 'none'; }
$('panel').addEventListener('click', e => { if (e.target === $('panel')) closePanel(); });
const trend = m => m > 1.05 ? '📈' : m < 0.95 ? '📉' : '➖';
const closeRow = label => `<div style="text-align:right;margin-top:12px"><button class="ghost" id="closeP">${label}</button></div>`;
/** Baris perbaikan bangunan (kayu + batu); kosong jika tidak rusak. */
function repairRow(id) {
  const f = damageFrac(id);
  if (f <= 0) return '';
  const cost = repairCost(f), ok = Object.entries(cost).every(([m, q]) => state.crops[m] >= q);
  const need = Object.entries(cost).map(([m, q]) => `${ITEMS[m].icon}${q} (punya ${state.crops[m]})`).join(' + ');
  return `<div class="row"><span class="ic">${isBroken(id) ? '🏚️' : '🔧'}</span>
    <div class="info">${isBroken(id) ? 'Bangunan rusak parah' : 'Bangunan rusak'} · ${Math.round(hpOf(id) / BUILDING_HP * 100)}%<small>Perbaiki butuh ${need}</small></div>
    <button data-repair="${id}" ${ok ? '' : 'disabled'}>Perbaiki</button></div>`;
}
export function renderPanel() {
  if (!ui.panel) return;
  const box = $('panelBox');
  if (BUILDING_NAMES[ui.panel] && isBroken(ui.panel)) {
    box.innerHTML = `<h2>🏚️ ${BUILDING_NAMES[ui.panel]} Rusak</h2><div class="sub">Dirusak hewan liar. Perbaiki dulu dengan 🪵 kayu dan 🪨 batu (tebang pohon / hancurkan batu).</div>` + repairRow(ui.panel) + closeRow('Tutup (Esc)');
    return;
  }
  renderBody(box);
  if (BUILDING_NAMES[ui.panel]) box.querySelector('.sub')?.insertAdjacentHTML('afterend', repairRow(ui.panel));
}
function renderBody(box) {
  if (ui.panel === 'shop') {
    box.innerHTML = `<h2>🏪 Toko Benih</h2><div class="sub">Uangmu: 🪙 ${state.money}</div>` +
      Object.entries(CROPS).map(([k, c]) => { const lk = state.level < c.level; return `<div class="row ${lk ? 'lock' : ''}"><span class="ic">${c.icon}</span>
        <div class="info">Benih ${c.name}<small>${lk ? '🔒 Terbuka di Level ' + c.level : `🪙 ${c.seed} · tumbuh ±${(c.grow / DAY_LEN).toFixed(1)} hari disiram · jual 🪙 ${c.price}`}</small></div>
        <span>x${seedCount(k)}</span>
        <button data-buy="${k}" data-n="1" ${lk || state.money < c.seed ? 'disabled' : ''}>Beli 1</button>
        <button data-buy="${k}" data-n="5" ${lk || state.money < c.seed * 5 ? 'disabled' : ''}>x5</button></div>`; }).join('') +
      `<div style="text-align:right;margin-top:12px"><button class="ghost" id="closeP">Tutup (Esc)</button></div>`;
  } else if (ui.panel === 'settings') {
    box.innerHTML = `<h2>⚙️ Pengaturan</h2><div class="sub">Atur suara dan data game</div>
      <div class="row"><span class="ic">${flags.muted ? '🔇' : '🔊'}</span><div class="info">Suara<small>${flags.muted ? 'Mati' : 'Nyala'}</small></div>
        <button data-set="sound">${flags.muted ? 'Nyalakan' : 'Matikan'}</button></div>
      <div class="row"><span class="ic">💾</span><div class="info">Simpan game<small>Otomatis tiap 10 detik</small></div>
        <button data-set="save">Simpan</button></div>
      <div class="row"><span class="ic">🗑️</span><div class="info">Mulai ulang<small>Hapus semua progres</small></div>
        <button data-set="reset">Hapus</button></div>` + closeRow('Tutup (Esc)');
  } else if (ui.panel === 'progress') {
    const need = xpNeed(state.level), q = questFor(state.level);
    const xpPct = Math.round(state.xp / need * 100), qPct = Math.min(100, Math.round(state.quest.earned / q.goal * 100));
    const next = Object.values(CROPS).find(c => c.level > state.level);
    box.innerHTML = `<h2>🎯 Progres</h2><div class="sub">Level naik dari EXP · target selalu berlanjut</div>
      <div class="kv"><b>⭐ Level ${state.level}</b><span>${state.xp} / ${need} EXP</span></div>
      <div class="bar"><i style="width:${xpPct}%;background:#8fe3ff"></i></div>
      <div class="kv"><b>🎯 Target</b><span>Hasilkan 🪙 ${q.goal} dari jualan</span></div>
      <div class="bar"><i style="width:${qPct}%"></i></div>
      <div class="sub">${state.quest.earned} / ${q.goal} · hadiah 🪙 ${q.coins} + ${q.xp} EXP · target selesai: ${state.quest.done}</div>
      <div class="kv"><b>Uang</b><span>🪙 ${state.money}</span><b>Hari</b><span>${state.day}</span>
      <b>Berikutnya</b><span>${next ? next.icon + ' Benih ' + next.name + ' di Level ' + next.level : 'Semua benih terbuka'}</span></div>` + closeRow('Tutup (Esc)');
  } else if (ui.panel === 'workshop') {
    box.innerHTML = `<h2>🔨 Bengkel</h2><div class="sub">Olah bahan jadi furnitur, lalu jual di Lapak · 🪵 ${state.crops.wood} · 🪨 ${state.crops.stone}</div>` +
      Object.entries(FURNITURE).map(([k, f]) => {
        const need = costOf(k).map(([m, q]) => `${ITEMS[m].icon}${q}`).join(' ');
        return `<div class="row"><span class="ic">${f.icon}</span>
        <div class="info">${f.name}<small>Bahan ${need} · jual 🪙 ${f.price}</small></div>
        <span>x${state.crops[k]}</span>
        <button data-craft="${k}" data-n="1" ${canCraft(k) ? '' : 'disabled'}>Buat</button>
        <button data-craft="${k}" data-n="5" ${canCraft(k, 5) ? '' : 'disabled'}>x5</button></div>`;
      }).join('') +
      `<div style="text-align:right;margin-top:12px"><button class="ghost" id="closeP">Tutup (Esc)</button></div>`;
  } else if (ui.panel === 'smelter') {
    const have = k => `${ITEMS[k].icon} ${state.crops[k]}`;
    box.innerHTML = `<h2>🔥 Peleburan</h2><div class="sub">Lebur bijih jadi batang bernilai tinggi (butuh ⚫ batu bara) · ${have('coal')} · ${have('copper')} · ${have('iron')} · ${have('gold')} · ${have('gem')}</div>` +
      Object.entries(SMELTED).map(([k, f]) => {
        const need = costOf(k).map(([m, q]) => `${ITEMS[m].icon}${q}`).join(' ');
        return `<div class="row"><span class="ic">${f.icon}</span>
        <div class="info">${f.name}<small>Bahan ${need} · jual 🪙 ${f.price}</small></div>
        <span>x${state.crops[k]}</span>
        <button data-craft="${k}" data-n="1" ${canCraft(k) ? '' : 'disabled'}>Lebur</button>
        <button data-craft="${k}" data-n="5" ${canCraft(k, 5) ? '' : 'disabled'}>x5</button></div>`;
      }).join('') +
      `<div style="text-align:right;margin-top:12px"><button class="ghost" id="closeP">Tutup (Esc)</button></div>`;
  } else if (ui.panel === 'inventory') {
    const items = Object.entries(ITEMS).filter(([k]) => state.crops[k] > 0);
    box.innerHTML = `<h2>🎒 Inventori</h2><div class="sub">Klik benih untuk dipilih (alat Tanam · Q ganti cepat)</div>` +
      Object.entries(CROPS).map(([k, c]) => `<div class="row"><span class="ic">${c.icon}</span>
        <div class="info">Benih ${c.name}${state.seed === k ? ' ✅' : ''}</div><span>x${seedCount(k)}</span>
        <button data-pick="${k}" ${state.seed === k ? 'disabled' : ''}>Pilih</button></div>`).join('') +
      `<h2 style="margin-top:14px;font-size:16px">Hasil &amp; bahan</h2>` +
      (items.length ? items.map(([k, c]) => `<div class="row"><span class="ic">${c.icon}</span><div class="info">${c.name}</div><span>x${state.crops[k]}</span></div>`).join('')
        : '<div class="sub">Belum ada — panen, pancing, tebang, atau hancurkan batu.</div>') +
      `<div style="text-align:right;margin-top:12px"><button class="ghost" id="closeP">Tutup (I / Esc)</button></div>`;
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
  if (b.dataset.set) {
    const a = b.dataset.set;
    if (a === 'sound') {
      flags.muted = !flags.muted; localStorage.setItem(SAVE_KEY + '-muted', flags.muted ? '1' : '0');
      toast(flags.muted ? '🔇 Suara dimatikan' : '🔊 Suara dinyalakan');
    } else if (a === 'save') { save(); toast('💾 Game tersimpan'); }
    else if (a === 'reset' && confirm('Hapus semua progres dan mulai dari awal?')) { localStorage.removeItem(SAVE_KEY); location.reload(); }
    return renderPanel();
  }
  if (b.dataset.buy) {
    const k = b.dataset.buy, n = +b.dataset.n, c = CROPS[k];
    if (state.money >= c.seed * n) { state.money -= c.seed * n; addSeed(k, n); sfx.coin(); }
  }
  if (b.dataset.craft && craft(b.dataset.craft, +b.dataset.n)) {
    sfx.build(); const r = SMELTED[b.dataset.craft]; if (r) addXp(r.xp * +b.dataset.n);
  }
  if (b.dataset.repair && repairBuilding(b.dataset.repair)) { sfx.build(); toast('🔧 Bangunan diperbaiki'); addXp(XP.repair); }
  if (b.dataset.pick) selectSeed(b.dataset.pick);
  if (b.dataset.sell) sell(b.dataset.sell, b.dataset.n);
  updateHud(); buildHotbar(); renderPanel(); save();
});
function sell(k, n) {
  const qty = n === 'all' ? state.crops[k] : Math.min(+n, state.crops[k]);
  if (qty < 1) return;
  const total = qty * Math.round(ITEMS[k].price * state.mult[k]);
  state.crops[k] -= qty; gainMoney(total); sfx.coin();
  addXp(Math.floor(total * XP.sellPer)); addEarned(total);
  updateHud(); renderPanel(); save();
}

export function updateHint(building) {
  const hint = $('hint');
  if (building && !ui.panel) {
    hint.style.display = 'block';
    hint.textContent = '[E] ' + (isBroken(building.id) ? '🏚️ Perbaiki ' : 'Buka ') + BUILDING_NAMES[building.id] + (damageFrac(building.id) > 0 && !isBroken(building.id) ? ' (rusak ' + Math.round(damageFrac(building.id) * 100) + '%)' : '');
  } else hint.style.display = 'none';
}

// ── Menu kanan atas ──
const menu = $('menu');
export const closeMenu = () => { menu.classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); };
$('menuBtn').addEventListener('click', () => {
  const open = menu.classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', open);
});
$('menuList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  closeMenu(); openPanel(b.dataset.menu);
});
addEventListener('pointerdown', e => { if (!menu.contains(e.target)) closeMenu(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

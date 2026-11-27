# Kebun Kecil

Game simulasi pertanian, mancing, dan jualan — top-down, dibuat dengan Three.js.

```bash
make run            # http://localhost:8000 (ganti: make run PORT=3000)
make build          # hasilkan dist/ — folder static siap deploy
make preview        # build lalu sajikan dist/ di http://localhost:8000
```

Deploy: unggah isi `dist/` ke hosting static mana pun (GitHub Pages, Netlify, Vercel, Cloudflare Pages).

## Struktur

```
index.html      markup HUD + import map
style.css       gaya HUD, hotbar, panel
src/
  main.js       titik masuk: siklus hari + loop utama
  config.js     konstanta & data (tanaman, ikan, alat)
  state.js      state game, simpan/muat (localStorage)
  engine.js     renderer, scene, kamera, lampu, helper mesh
  world/
    index.js      gabungan + update per frame
    scenery.js    tanah dasar, pagar, pohon, batu, bunga, jalan
    river.js      sungai, riak, jembatan
    farm.js       tile ladang, model tanaman, pertumbuhan
    buildings.js  toko benih & lapak jual, kerusakan & perbaikan (kayu + batu)
  player.js     model & gerak pemain, tabrakan
  input.js      keyboard, mouse, klik-tahan, kursor tile
  crafting.js   pengolahan bahan → furnitur (Bengkel) & batang (Peleburan)
  inventory.js  stok & pilihan benih (terpisah dari alat)
  actions.js    aksi alat: cangkul, siram, tanam, panen
  fishing.js    mekanik memancing
  (kapak)       menebang pohon di actions.js (chopTree), pohon di world/scenery.js
  (palu)        menghancurkan batu: smashRock di actions.js, batu di world/scenery.js
  (beliung)     menambang bijih: mineOre di actions.js, area tambang di world/mine.js
  animals.js    hewan liar (kelinci, babi hutan, rusa): kabur saat terancam, makan tanaman, rusak bangunan; berburu dengan Tombak (🔱, tombol 9)
  weather.js    langit, cahaya, hujan
  ui.js         HUD, hotbar, toast, panel toko/lapak
  audio.js      efek suara
```

# Pantura Rush

Game balap vertikal bergaya Road Fighter dengan nuansa jalur Pantura. PWA murni HTML + Canvas, tanpa dependensi, bisa dimainkan offline.

## Fitur
- Kendaraan lokal: mobil, motor, angkot, bus, truk, becak, dan ambulance (dengan peringatan sirene)
- Siklus siang, senja, malam (semua kendaraan menyalakan lampu) dan cuaca cerah, mendung, hujan, petir
- Jalan berbelok, polisi tidur, lubang, genangan, kendaraan NPC bisa bertabrakan beruntun
- Tanpa nyawa: kalah hanya kalau bensin habis; tabrakan membuat tangki bocor (makin cepat makin parah)
- Koin di jalan untuk beli BBM di pom bensin dan upgrade di bengkel (tangki, bodi, klakson); anggaran koin per siklus dibatasi
- Klakson berjangkauan (bus dan truk butuh 2 klakson sebelum upgrade), gas dan rem yang menggeser posisi mobil di layar
- Combo nyaris-tabrak, slipstream di belakang bus/truk, checkpoint kota rute Pantura (Bekasi sampai Surabaya)
- Layanan di jalan: Pertamina, Pertamini, Rest Area, dan Bengkel (semua lewat lajur samping dengan auto-drive)
- Gapura kota Selamat Jalan dan Selamat Datang (nama sesuai checkpoint, selang sekitar 3 detik); gambar kota khusus opsional di `icons/gapura/`
- Garasi 5 mobil dengan sprite berwarna; mobil terbuka otomatis berdasarkan total koin dari semua permainan (tersimpan di perangkat)
- Kesulitan bertahap: mudah sampai bengkel pertama
- **Mode permainan** (tombol Mode di menu utama): Endless Pantura dan **Rush Hour** (60 detik, stopwatch +1 sampai 5 detik, NOS dengan efek blur, tabrakan mengurangi detik, jam mulai dan kesulitan bisa diatur); Story akan menyusul
- **Mode Story** (Stage 1 · Berangkat Kerja): 06:00-08:00 dalam 3 menit nyata, tiba di kantor sebelum jam 08:00 dengan bintang 1-3, antrean pom 0-7 mobil (waktu tetap berjalan, boleh keluar antrean), cuplikan cerita; Stage 2 dan 3 menyusul
- **Event jalan**: perempatan berlampu (kendaraan melintas dari samping), bundaran (pulau menutup jalur tengah), dan jalan diperbaiki yang menutup 1-3 lajur; semua muncul dengan peringatan dulu
- **Palang kereta api**: peringatan, palang menutup, kereta lewat; ketuk REM sekali mobil berhenti sendiri, tekan GAS setelah palang terbuka, kendaraan lain ikut antre, menerobos = tabrakan
- Pengaturan: joystick dinamis/tetap, kontrol tombol/joystick penuh, editor tata letak, grafis hemat, kilatan layar, musik dan SFX
- Tutorial di dalam game, petunjuk singkat saat pertama bertemu objek (Pertamina, Pertamini, bengkel, ambulance, polisi tidur, genangan, lubang)
- Pause otomatis saat aplikasi disembunyikan, bagikan skor, install ke layar utama, pembaruan otomatis

## Kontrol
- HP (mode Tombol Layar): joystick untuk setir, tombol GAS (maju ke depan layar), REM (mundur), KLAKSON
- HP (mode Full Joystick, di Pengaturan): geser joystick ke atas = gas, ke bawah = rem, **ketuk layar 2x = klakson** (tombol gas/rem/klakson disembunyikan)
- Rush Hour: ambil item NOS agar mobil melesat 3 detik (mobil terkunci di bawah, gas dan rem tidak bisa dipakai, setir tetap bisa)
- PC: panah kiri/kanan atau A/D (setir), panah atas/bawah atau W/S (gas/rem), H (klakson)
- Penjelasan lengkap semua objek dan event ada di **Pengaturan > Tutorial & Info Objek**

## Struktur
```
index.html            halaman dan elemen kontrol; urutan muat skrip ada di sini
style.css
audio.js              pengelola audio (satu AudioContext, musik streaming)
js/                   kode game, dimuat sebagai skrip klasik berurutan (cakupan global bersama)
  core.js             konstanta, kanvas, variabel global, daftar kota, versi (APP_VER)
  assets.js           jalur aset dan audio game (klakson, gas, rem, petunjuk)
  modes.js            mode Rush Hour (timer, stopwatch, NOS) dan pemilih mode
  rail.js             palang kereta api
  events.js           perempatan, bundaran, jalan diperbaiki, dan penghalang aktif (palang/lampu merah)
  story.js            mode Story: stage, cuplikan cerita, antrean pom, bintang
  state.js            konfigurasi, reset state, fungsi bantu dunia
  render-objects.js   ambulance, speedometer, gapura, pom/bengkel (gambar dan HUD)
  shop.js             alur masuk/keluar layanan dan layar toko
  world.js            update() per frame, spawn, tabrakan, akhir permainan
  render.js           penggambaran frame dan HUD
  loop.js             loop utama, kontrol, jeda
  menus.js            layar utama, pengaturan, tutorial, garasi, layar tamat
  layout-editor.js    editor tata letak tombol
  pause.js            tombol dan menu jeda
  main.js             kait uji, pause otomatis, service worker
sw.js                 service worker (offline, cache)
manifest.webmanifest  PWA
icons/                ikon kendaraan, tombol, toko, item, kereta, gapura, dan ikon aplikasi
assets/               sfx/, music/, menu/ (lihat README tiap folder)
tests/smoke.js        uji asap tanpa browser (memuat skrip sesuai urutan di index.html)
tools/                bump-version.js (naikkan versi) dan check.js (cek sintaks)
.github/workflows/    CI (cek sintaks dan uji asap)
```
Karena skrip berbagi cakupan global, **menambah berkas JS baru berarti menambahkannya ke `index.html` (urutan penting) dan ke daftar `CORE` di `sw.js`**.

## Menjalankan lokal
```bash
npm run serve        # atau: python3 -m http.server 8080
```
Buka http://localhost:8080. Service worker butuh `localhost` atau HTTPS.

## Deploy ke GitHub Pages
1. Push semua berkas ke branch `main`.
2. Di GitHub: Settings, Pages, Source: `Deploy from a branch`, branch `main`, folder `/ (root)`.
3. Buka `https://USERNAME.github.io/NAMA-REPO/`.

## Rilis versi baru
Browser menyimpan salinan game (cache) supaya bisa dimainkan offline. Agar pemain mendapat versi terbaru, **nomor versi harus dinaikkan setiap kali kamu mengubah kode atau aset**. Nomor itu ada di dua tempat: `const V = 'pantura-rush-vN'` di `sw.js` dan `var APP_VER='N'` di `js/core.js`.

Cara otomatis (butuh Node.js terpasang):
```bash
npm run bump                          # menaikkan kedua nomor sekaligus
git add -A && git commit -m "Rilis" && git push
```
Cara manual tanpa Node.js: ubah kedua angka itu sama-sama menjadi angka berikutnya (mis. 10 menjadi 11), bisa langsung lewat editor di github.com, lalu commit.

Jangan menambahkan properti `id` di `manifest.webmanifest`: itu mengubah identitas aplikasi sehingga browser menganggap aplikasi yang sudah terpasang belum terpasang.

## Tes
```bash
npm run check        # cek sintaks semua berkas JS
npm test             # uji asap: memainkan game 40.000 frame dengan input acak
```
CI (`.github/workflows/ci.yml`) menjalankan keduanya di setiap push.

## Aset dan lisensi
Kode berlisensi MIT. Aset (musik, SFX, video, ikon) punya lisensi sendiri: isi `CREDITS.md`.
Aset sudah dikompres (total sekitar 5 MB). Panduan mengecilkan aset ada di README tiap folder `assets/`.

## Ide yang belum dikerjakan (perlu diskusi)
- Garasi dan dompet koin permanen, mobil dengan karakter berbeda
- Tantangan harian dengan seed sama dan papan skor (butuh server, dan pemisahan RNG dunia dari efek)
- Perlintasan kereta api, banjir rob, hewan menyeberang, kabut dan stage pegunungan atau tol
- Font disimpan lokal (saat ini dimuat dari Google Fonts, jadi saat offline memakai font cadangan)
- Memecah `game.js` menjadi modul (input, UI, dunia, audio)

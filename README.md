# RUMAH MAKAN NUSANTARA 3D

Game simulasi restoran 3D berbasis browser menggunakan HTML, CSS, JavaScript ES Modules, Three.js, dan Firebase opsional.

## Fitur yang tersedia
- Scene restoran 3D dengan kamera orbit, pencahayaan, bayangan, meja, kursi, dapur, tanaman, dan pelanggan sederhana.
- Interaksi dengan objek: ketuk meja untuk mengantarkan pesanan dan dapur untuk memasak.
- Pesanan pelanggan otomatis muncul.
- Menu makanan Nusantara, biaya bahan, harga jual, koin, EXP, level, reputasi, dan bonus harian.
- Upgrade meja, dapur, dekorasi, serta perluasan restoran.
- Toko untuk membuka menu makanan.
- Penyimpanan otomatis di browser (localStorage).
- Login Google dan cloud save Firebase Realtime Database setelah konfigurasi.

## Menjalankan secara lokal
Karena menggunakan JavaScript ES Modules, jalankan melalui server lokal (bukan membuka file index.html langsung).
Contoh:
- VS Code: ekstensi Live Server, lalu klik **Go Live**.
- Python: `python -m http.server 8000`, lalu buka `http://localhost:8000`.

Tidak membutuhkan backend Node.js. Semua file frontend statis.

## Konfigurasi Firebase
1. Buat project di https://console.firebase.google.com/.
2. Tambahkan aplikasi Web dan salin konfigurasi Firebase.
3. Aktifkan **Authentication → Sign-in method → Google**.
4. Tambahkan domain yang dipakai di **Authentication → Settings → Authorized domains**. Untuk GitHub Pages, tambahkan `USERNAME.github.io`.
5. Buat **Realtime Database** di region yang sesuai.
6. Salin konfigurasi ke `firebase-config.js`. Isi `apiKey`, `authDomain`, `databaseURL`, `projectId`, `messagingSenderId`, dan `appId`.
7. Atur rules database. Contoh awal untuk data pemain yang hanya bisa dibaca/ditulis pemiliknya:

```json
{
  "rules": {
    "players": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

Jangan gunakan rules terbuka untuk produksi. Validasi tambahan dan pembatasan data dapat ditambahkan sebelum game dirilis ke publik. Jangan pernah memasukkan Firebase Admin SDK atau private credentials ke frontend.

## Upload ke GitHub Pages
1. Buat repository GitHub bernama `rumah-makan-nusantara-3d`.
2. Upload seluruh isi folder project ke root repository.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main`, folder `/ (root)`, lalu Save.
6. Tunggu deployment dan buka URL GitHub Pages.

## Kontrol
- Android/tablet: geser satu jari untuk memutar kamera, cubit untuk zoom, ketuk meja/dapur/tombol untuk interaksi.
- PC/laptop: drag mouse untuk memutar kamera, scroll untuk zoom, klik objek/tombol untuk interaksi.

## Catatan status dan batasan
Ini adalah versi awal playable (single-player sandbox). Multiplayer online, leaderboard global, sistem pegawai yang berjalan mandiri, animasi karakter kompleks, audio produksi, dan aset model profesional belum diimplementasikan. Login Google/cloud save memerlukan konfigurasi Firebase milik pemilik project dan harus diuji pada domain hosting yang telah diotorisasi. Tanpa Firebase, game tetap dapat dimainkan dan progres tersimpan lokal di browser.

## Struktur
```text
RUMAH-MAKAN-NUSANTARA-3D/
├── index.html
├── style.css
├── game.js
├── firebase-config.js
├── manifest.json
├── README.md
├── js/
│   ├── scene.js
│   ├── save-system.js
│   └── economy.js
└── assets/
    ├── models/
    ├── textures/
    ├── sounds/
    └── images/
```

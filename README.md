# Hidden Jakarta — Discover the city beyond the obvious

Panduan kota Jakarta bergaya majalah editorial: tempat-tempat tersembunyi yang layak mendapat perhatian — kedai kopi, restoran independen, galeri seni, toko buku, ruang kreatif, arsitektur unik, dan sudut kota yang tenang.

## Teknologi yang dipakai

| Lapisan | Teknologi |
|---|---|
| **Frontend** | React + TypeScript (aplikasi single-page, komponen modular per halaman: Home, Discover, PlaceDetail, Neighborhood, Saved, Submit, About) |
| **Backend** | Bun + TypeScript — server actions di `server/src/actions.ts` (semua logika bisnis dan akses data jalan di server, bukan di browser) |
| **Database** | SQLite (server-side, file `app.db`) via **Drizzle ORM** — skema di `server/src/schema.ts`, migrasi di `drizzle/` |
| **Peta** | MapViewer bawaan platform (SDK) dengan pin bernomor dan fallback peta statis |
| **Bookmark** | localStorage browser (halaman Saved) |

### Kualitas konten

Semua tempat diverifikasi lewat places graph Meta: nama, alamat, jam buka, koordinat, dan tautan website/Instagram adalah data asli tempat tersebut — tanpa rating, ulasan, atau statistik yang dikarang. Data mentah hasil verifikasi tersimpan di `client/src/research/places.json`. Dua kandidat tempat yang tidak bisa diverifikasi (Aksara Kemang, Museum Proklamasi) sengaja tidak dimasukkan. Setiap tempat punya foto asli (cover + galeri), cerita editorial, dan bagian "Why we love this place".

## Fitur utama

- **Homepage:** hero editorial, featured discoveries, jelajah per kategori, panduan kawasan, editor's picks.
- **Discover:** pencarian nama tempat, filter kategori dan kawasan, sorting (terbaru / editor's picks), tampilan grid/list, peta interaktif dengan pin bernomor.
- **Place Detail:** foto cover besar, deskripsi editorial, alamat, jam buka, tautan Google Maps, website, dan Instagram, galeri foto, "Why we love this place", tempat terkait.
- **Neighborhood:** panduan per kawasan (Menteng, Cikini, Blok M, Kemang, Kota Tua, Senopati, Glodok) dengan pengantar dan tempat-tempat di area tersebut.
- **Saved:** bookmark tempat favorit (localStorage), bisa dihapus.
- **Submit a Place:** form usulan tempat dengan validasi, tersimpan di database sebagai pending untuk editor.
- **About:** filosofi Hidden Jakarta.

## Struktur proyek

- `client/` — aplikasi React
  - `src/views/` — halaman: Home, Discover, PlaceDetail, Neighborhood, Saved, Submit, About
  - `src/images.ts` — pemetaan tempat → foto
  - `src/research/places.json` — data tempat terverifikasi (sumber)
  - `src/api.ts` — client RPC ke server actions
- `server/src/` — backend
  - `actions.ts` — semua server actions (pencarian, filter, submit tempat)
  - `schema.ts` — skema database Drizzle
  - `catalog.ts` — katalog 19 tempat kurasi
- `drizzle/` — migrasi database (0001–0002)
- `DATA-PLAN.md` — dokumentasi arsitektur data

## Tabel database

`places`, `categories`, `neighborhoods`, `submissions` (ditambah bookmark di localStorage, bukan di database).

## Menjalankan

Install dependensi dengan Bun, lalu lihat `scripts` di `package.json` untuk perintah menjalankan dan build. Migrasi database diterapkan lewat Drizzle; katalog di-seed sekali saat pertama dibuka; data pengguna tersimpan di SQLite (`app.db`, tidak ikut di-commit).

## Catatan

Foto tempat di `client/src/assets/` **tidak termasuk** dalam push ini karena berupa file biner — salin folder tersebut dari proyek asli sebelum menjalankan. `app.db` juga sengaja tidak ikut di-commit.

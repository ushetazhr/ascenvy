# Ascenvy

![Live Demo](https://img.shields.io/badge/Live%20Demo-ascenvy.pages.dev-brightgreen)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Tech](https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JavaScript-orange)
![Hosting](https://img.shields.io/badge/Hosting-Cloudflare%20Pages-blue)

### Live Demo: https://ascenvy.pages.dev

Ascenvy adalah web app latihan dasar 5 menit tanpa alat — katalog gerakan, sesi interaktif bertimer, jadwal mingguan yang bisa diedit, tantangan 7 hari, kuis “Cek Gerak”, progres & streak lokal, dan dinding medali. Semua progres tersimpan di browser pengguna (localStorage), tanpa akun dan tanpa data yang dikirim ke server.

---

## Fitur Utama

- **Katalog gerakan** — filter kategori/level/durasi, kartu gerakan, dan halaman detail statis per gerakan (`gerakan/*.html`) plus template dinamis (`gerakan/detail.html`).
- **Sesi interaktif 5 menit** — timer ring + checklist langkah, GIF/YouTube (nocookie) bila tersedia, dan penyelesaian yang tercatat ke progres harian.
- **Jadwal mingguan** — template siap pakai + CRUD jadwal kustom (localStorage), sesi bisa langsung dimulai dari hari yang dipilih.
- **Tantangan 7 hari & kelas** — misi harian otomatis dari durasi sesi aktif, kode kelas manual, rekap teman manual, dan ekspor CSV.
- **Cek Gerak (kuis)** — kuis per gerakan dan kuis ringkas di beranda; hasil memengaruhi badge/medali.
- **Progres & streak** — kalender aktivitas, total menit/sesi, streak dengan 2 hari bebas per minggu, level pengguna, dan “lanjutkan terakhir”.
- **Medali pencapaian** — dinding medali SVG dengan tier (common/rare/epic/legendary) dan dialog detail.
- **Keselamatan** — panduan tanda bahaya, FAQ, dan checklist sebelum menambah set.
- **UX** — tema gelap/terang (mengikuti `prefers-color-scheme`, tersimpan lokal), PWA manifest + ikon, SEO meta/Open Graph + JSON-LD, `sitemap.xml`, `robots.txt`, dan halaman `404.html`.

## Tech Stack

| Lapisan | Isi |
|---|---|
| Markup & Style | HTML5 semantik, CSS modular (`assets/css/*`), Google Fonts |
| Interaksi | Vanilla JavaScript modular (`assets/js/*`), tanpa framework |
| Motion | GSAP + ScrollTrigger + Lenis (progressive enhancement, menghormati `prefers-reduced-motion`) |
| Data | `assets/js/library.js` (katalog runtime), `assets/js/data.js`, `content/**/*.json` |
| Media | GIF demo dari dataset terbuka + embed YouTube nocookie (fallback tautan eksternal) |
| Hosting | Static site di Cloudflare Pages |

## Struktur File

```text
.
├── index.html            # Beranda + misi hari ini
├── mulai.html            # Panduan pemula 3 menit
├── gerakan.html          # Katalog gerakan (filter & pencarian)
├── gerakan/
│   ├── detail.html       # Template detail dinamis
│   └── <slug>.html       # Halaman detail statis per gerakan
├── sesi.html             # Sesi interaktif 5 menit (timer + checklist)
├── jadwal.html           # Jadwal mingguan (template + editor)
├── tantangan.html        # Tantangan 7 hari & kelas
├── progres.html          # Progres, streak, level, medali
├── keselamatan.html      # Panduan aman, FAQ, kontak
├── 404.html
├── content/
│   ├── program.json
│   └── movements/*.json  # Konten gerakan (sumber untuk halaman statis)
├── assets/
│   ├── css/              # base/theme/style + per halaman
│   ├── js/               # core, catalog, sesi, progress, challenge, motion, dll.
│   └── vendor/           # GSAP, ScrollTrigger, Lenis (lokal)
├── favicon.svg, og-image.png, icon-512.png, apple-touch-icon.png
├── site.webmanifest, robots.txt, sitemap.xml
└── LICENSE
```

> Catatan konten: data katalog lengkap berada di `assets/js/library.js`; `content/movements/*.json` berisi subset gerakan yang dirender sebagai halaman statis.

## Menjalankan Secara Lokal

Situs ini sepenuhnya statis — cukup sajikan folder root lewat server lokal (beberapa fitur seperti embed video/storage membutuhkan origin http/https):

```bash
# Opsi 1 — serve (Node)
npx serve .

# atau
npx http-server .

# lalu buka alamat lokal yang ditampilkan, misalnya http://localhost:3000
```

Tanpa Node? Buka `index.html` langsung di browser juga bisa untuk membaca halaman statis, tetapi progres lokal dan embed video tertentu lebih andal lewat server lokal.

## Deploy

Repo ini adalah output statis yang siap dideploy ke Cloudflare Pages (atau host statis lain):

- **Build command:** kosongkan / tidak diperlukan
- **Build output directory:** `.` (root repo)
- **Root directory:** `/`

## Lisensi

MIT — lihat [LICENSE](LICENSE). Atribusi media pihak ketiga tercantum pada `keselamatan.html#tentang` (termasuk kredit GIF © Gym Visual dan dataset gerakan).

<div align="center">
  <img src="docs/screenshots/logo.svg" alt="Logo Folio" width="120" height="68" />
  <h1>Folio — Studio PDF &amp; Dokumen Privat</h1>
  <p>
    <strong>Platform studio PDF sumber terbuka yang cepat, privat, dan bebas gangguan — menghadirkan 25+ alat pengolah PDF serta PDF Reader terpadu di atas backend Rust.</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Rust-Edition%202024-000000?logo=rust&logoColor=white" alt="Rust Edition 2024" />
    <img src="https://img.shields.io/badge/laravel--rust-0.2-E11D48" alt="laravel-rust 0.2" />
    <img src="https://img.shields.io/badge/React-19%20%2B%20Inertia%20v3-149ECA?logo=react&logoColor=white" alt="React 19 & Inertia v3" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/SQLite-Local%20Storage-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
    <img src="https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white" alt="Docker Ready" />
    <a href="LICENSE.md"><img src="https://img.shields.io/badge/Lisensi-MIT-16A34A" alt="Lisensi MIT" /></a>
  </p>
  <p>
    <a href="#ringkasan-proyek">Ringkasan</a> &bull;
    <a href="#tampilan-aplikasi-nyata">Tampilan Aplikasi</a> &bull;
    <a href="#fitur-utama">Fitur Utama</a> &bull;
    <a href="#tumpukan-teknologi">Teknologi</a> &bull;
    <a href="#struktur-proyek">Struktur Proyek</a> &bull;
    <a href="#instalasi-dan-menjalankan-aplikasi">Instalasi</a> &bull;
    <a href="#lisensi-sumber-terbuka">Lisensi</a>
  </p>
</div>

---

## Ringkasan Proyek

**Folio** (`pdF Folio`) adalah aplikasi web *full-stack* untuk mengedit, menandatangani, mengonversi, mengompres, dan mengelola dokumen PDF secara cepat dan privat tanpa iklan maupun watermark. Seluruh pemrosesan dokumen dijalankan langsung oleh backend **Rust (`laravel-rust`)** menggunakan pustaka native (`lopdf`, `hayro`, `image`, `zip`) serta penyimpanan lokal **SQLite** dengan kebijakan **Auto-Delete 1 Jam** untuk setiap file unggahan dan hasil proses.

Antarmuka Folio dibangun menggunakan **Inertia.js v3 + React 19 + TypeScript + Tailwind CSS v4** dengan sistem desain putih-merah yang bersih, dukungan dwibahasa (**EN / ID**), autentikasi manual + **Google OAuth 2.0**, serta tampilan responsif untuk desktop maupun perangkat mobile.

---

## Tampilan Aplikasi Nyata

Seluruh tangkapan layar di bawah diambil langsung dari aplikasi **Folio** yang berjalan secara lokal.

### Halaman Utama, Studio Workspace & Autentikasi

<table>
  <tr>
    <th width="50%">Halaman Utama &amp; Preview Interaktif (<code>/</code>)</th>
    <th width="50%">Folio Studio — Workspace 3 Panel (<code>/studio</code>)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing-hero.jpg" alt="Tampilan Halaman Utama Folio" width="100%" /></td>
    <td><img src="docs/screenshots/studio-workspace.png" alt="Tampilan Studio Workspace Folio" width="100%" /></td>
  </tr>
  <tr>
    <td>Menampilkan hero split putih-merah, navigasi responsif, pengalih bahasa <code>EN / ID</code>, serta preview interaktif fitur Folio Studio yang berganti otomatis.</td>
    <td>Ruang kerja utama 3 panel: <strong>PDF Library</strong> di kiri, area <em>drag-and-drop</em> + <strong>Omnibar (⌘K)</strong> + <em>Popular Tools</em> di tengah, dan daftar lengkap <strong>All 25 Tools</strong> di kanan.</td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%">Halaman Pendaftaran &amp; Google OAuth (<code>/register</code>)</th>
    <th width="50%">Mode Mobile &amp; Drawer Alat PDF</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/auth-signup.jpg" alt="Tampilan Halaman Sign Up Folio" width="100%" /></td>
    <td><img src="public/images/folio-reader-preview.png" alt="Tampilan PDF Reader Folio" width="100%" /></td>
  </tr>
  <tr>
    <td>Desain <em>split-panel</em> putih-merah dengan indikator kekuatan kata sandi real-time, dukungan <strong>Continue with Google</strong>, opsi <em>Remember Me</em>, serta pengalih bahasa <code>EN / ID</code>.</td>
    <td><strong>PDF Reader &amp; Preview</strong> bawaan untuk membaca, memeriksa metadata, dan mengelola dokumen langsung dari <em>PDF Library</em> tanpa meninggalkan Studio.</td>
  </tr>
</table>

<details>
<summary><strong>Lihat Galeri Preview Alat PDF Lainnya (Convert, Compress, Merge, Redact, Sign, Watermark)</strong></summary>
<br />

<table>
  <tr>
    <th width="33.3%">Convert PDF &amp; Gambar</th>
    <th width="33.3%">Compress PDF</th>
    <th width="33.3%">Combine &amp; Merge PDF</th>
  </tr>
  <tr>
    <td><img src="public/images/folio-convert-preview.png" alt="Folio Convert Preview" width="100%" /></td>
    <td><img src="public/images/folio-compress-preview.png" alt="Folio Compress Preview" width="100%" /></td>
    <td><img src="public/images/folio-merge-preview.png" alt="Folio Merge Preview" width="100%" /></td>
  </tr>
  <tr>
    <th>Redact Dokumen Sensitif</th>
    <th>Digital Signing &amp; Sertifikat</th>
    <th>Add Watermark</th>
  </tr>
  <tr>
    <td><img src="public/images/folio-redact-preview.png" alt="Folio Redact Preview" width="100%" /></td>
    <td><img src="public/images/folio-sign-preview.png" alt="Folio Sign Preview" width="100%" /></td>
    <td><img src="public/images/folio-watermark-preview.png" alt="Folio Watermark Preview" width="100%" /></td>
  </tr>
</table>

</details>

---

## Fitur Utama

- **25+ Alat PDF Lengkap dalam Satu Studio**:
  - **Recommended**: *PDF Text Editor, Merge, Split, Rotate, Compare, Compress, Convert, OCR / Cleanup Scans, Redact, PDF Multi Tool*.
  - **Signing**: *Sign with Certificate, Timestamp PDF, Sign, Shared Signing*.
  - **Document Security**: *Add Password, Add Watermark, Add Stamp to PDF, Sanitize, Flatten, Unlock PDF Forms, Change Permissions*.
  - **Verification & Review**: *Get ALL Info on PDF, Validate PDF Signature, Edit Table of Contents*, dll.
- **PDF Reader & Library Terintegrasi**: Unggah banyak file PDF/gambar sekaligus atau proses satu folder penuh (*batch folder*), lalu pratinjau langsung dari sidebar **PDF Library**.
- **Omnibar Cepat (`⌘K` / `Ctrl+K`)**: Cari dan buka salah satu dari 25+ alat PDF secara instan lewat pintasan keyboard.
- **Privasi Pertama & Auto-Delete 1 Jam**: Tanpa iklan, tanpa watermark paksa, dan tanpa pelacakan; seluruh file unggahan serta hasil proses dibersihkan otomatis setelah 1 jam (atau dapat dihapus manual kapan saja).
- **Autentikasi Lengkap + Google OAuth 2.0**: Proteksi rute `/studio`, registrasi/login email, fitur *Remember Me*, dan masuk instan dengan akun Google.
- **Dwibahasa (`EN` / `ID`) & Ramah Mobile**: Dukungan Bahasa Inggris dan Bahasa Indonesia di seluruh halaman, serta tata letak responsif dengan *slide-over drawer* dan daftar alat langsung di perangkat mobile.

---

## Tumpukan Teknologi

| Lapisan | Teknologi |
| --- | --- |
| **Backend & CLI** | Rust (Edition 2024), `laravel-rust` `0.2`, `tokio`, `serde`, `thiserror`, `mimalloc` |
| **Pemrosesan PDF & Gambar** | `lopdf` `0.48`, `hayro` `0.9`, `image` `0.25`, `zip` `9.9` |
| **Basis Data & Sesi** | SQLite (via `laravel-rust` / SQLx) dengan skema & migrasi Rust |
| **Antarmuka (Frontend)** | React `19.3`, TypeScript `5.9`, Inertia.js `v3` (`@inertiajs/react`) |
| **Styling & Build** | Tailwind CSS `v4` (`@tailwindcss/vite`), Vite Plus (`vite-plus`) |
| **Autentikasi** | Session Auth, Password Hashing, Google OAuth 2.0 |
| **Container & Deploy** | `Dockerfile` multi-stage (`node:22-slim` + `rust:slim-bookworm` + `debian:bookworm-slim`) |

---

## Struktur Proyek

```text
pdf-folio/
├── src/
│   ├── actions/          # Aksi terjadwal (mis. pembersihan otomatis file kedaluwarsa 1 jam)
│   ├── config/           # Konfigurasi aplikasi, database, CORS, dan layanan OAuth
│   ├── http/
│   │   ├── handlers/     # Handler auth, Google OAuth, studio, unggah & unduh dokumen PDF
│   │   └── middleware/   # Middleware Inertia shared props & autentikasi
│   ├── models/           # Model User dan DocumentJob + factory
│   ├── routes/           # Definisi rute web, API, dan channels
│   ├── services/         # Mesin pemroses 25+ alat PDF (pdf_processor.rs)
│   └── app.rs            # Konfigurasi inti ApplicationBuilder, migrasi, auth, dan healthcheck (/up)
├── resources/
│   ├── css/              # Konfigurasi tema & token Tailwind CSS v4 (app.css)
│   ├── js/
│   │   ├── components/   # Komponen marketing (Navbar, Footer, StudioPreviewCard) & ikon Studio
│   │   ├── data/         # Data slide, dokumentasi, dan artikel catatan rilis
│   │   └── pages/        # Halaman Landing, Welcome (/studio), Auth (Login/Register), Blog, Docs, Download, Philosophy, Roadmap
│   └── views/            # Template root HTML (app.html)
├── database/
│   ├── migrations/       # Migrasi tabel users, cache, jobs, document_jobs, dan social_login
│   └── seeders/          # Database seeder
├── docs/
│   └── screenshots/      # Logo SVG & tangkapan layar aplikasi untuk dokumentasi
├── public/
│   └── images/           # Aset gambar preview resmi Folio Studio
├── tests/                # Pengujian integrasi API, document_jobs, dan halaman welcome
├── Dockerfile            # Build produksi multi-stage siap deploy (Koyeb / Render / VPS)
└── .dockerignore         # Pengecualian file lokal saat build container
```

---

## Instalasi dan Menjalankan Aplikasi

### Prasyarat

- **Rust** (toolchain stabil yang mendukung Edition 2024)
- **Node.js `>= 22.18.0`** dan **npm**

### Menjalankan Secara Lokal

```bash
# 1. Kloning repositori
git clone https://github.com/hafifradhitya/pdf-folio.git
cd pdf-folio

# 2. Pasang dependensi frontend
npm install

# 3. Salin konfigurasi environment & buat APP_KEY
cp .env.example .env
cargo run -- key:generate

# 4. Jalankan migrasi basis data SQLite
cargo run -- migrate

# 5. Jalankan server Rust, queue worker, dan Vite dev server bersamaan
npm run dev
```

Setelah berjalan, buka **http://localhost:8000** di browser Anda.

*(Opsional)* Jika ingin mengaktifkan **Login with Google**, tambahkan kredensial OAuth berikut di `.env`:
```env
GOOGLE_CLIENT_ID=client-id-anda.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=client-secret-anda
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback
```

### Menjalankan via Docker (Produksi)

```bash
docker build -t folio-pdf .
docker run -p 8000:8000 --env-file .env folio-pdf
```

### Pengujian & Pemeriksaan Kode

```bash
# Jalankan pengujian backend Rust
cargo test

# Periksa lint Rust
cargo clippy --all-targets

# Periksa tipe TypeScript & build produksi frontend
npm run types:check
npm run build
```

---

## Lisensi Sumber Terbuka

Proyek ini dirilis di bawah **Lisensi MIT** — lihat berkas [LICENSE.md](LICENSE.md) untuk informasi lengkap.

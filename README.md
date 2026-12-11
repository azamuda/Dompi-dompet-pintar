# Dompi — Dompet Pintar

**Dompi (Dompet Pintar)** adalah aplikasi web manajemen keuangan pribadi berbahasa Indonesia dengan desain **Neo-Brutalist pastel**. Aplikasi ini menggabungkan backend **Laravel 13 REST API** (autentikasi token via **Laravel Sanctum**) dengan frontend **React 19 + TypeScript** yang dibangun sebagai Progressive Web App (PWA).

---

## Teknologi Utama

| Lapisan | Teknologi |
| --- | --- |
| **Backend** | PHP `^8.3`, Laravel `^13.17`, Laravel Sanctum `^4.0` |
| **Database** | MySQL / SQLite (konfigurasi via `.env`) |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4 |
| **Visualisasi & Ikon** | Chart.js (`react-chartjs-2`), Lucide React |
| **PWA** | `vite-plugin-pwa` (`autoUpdate`) |
| **Pengujian & Linter** | Pest 5, Laravel Pint, Oxlint |

---

## Fitur Utama

- **Autentikasi & Pemulihan Akun**: Daftar, masuk, ubah nama profil, keluar, serta alur lupa/atur ulang kata sandi lengkap (`/api/forgot-password` & `/api/reset-password`) dengan token Sanctum dan pembatasan laju permintaan (*rate limiting*).
- **Dashboard Ringkasan**: Kartu metrik Total Saldo, Total Pemasukan, dan Total Pengeluaran beserta persentase perbandingan terhadap bulan sebelumnya dan arus bersih bulan berjalan.
- **Visualisasi Data**: Grafik batang Arus Kas bulanan (6 bulan dan 12 bulan) serta diagram donat rincian pengeluaran per kategori.
- **Manajemen Transaksi**: Catat pemasukan dan pengeluaran lengkap dengan kategori, dompet (`Tunai`, `BCA`, `Mandiri`, `BRI`, `GoPay`, `OVO`, `DANA`), tanggal, dan catatan; dukung pencarian global (`Ctrl + K` / `⌘ + K`), filter jenis & dompet, hapus transaksi, serta **Ekspor CSV**.
- **Dompet**: Ringkasan saldo, total pemasukan, dan total pengeluaran per sumber dana.
- **Anggaran Bulanan & Notifikasi**: Atur batas anggaran pengeluaran bulanan per kategori (upsert per kategori), pantau progres pemakaian, serta terima notifikasi otomatis saat pemakaian mencapai ≥ 80% atau melebihi batas.
- **Statistik**: Rasio tabungan, rata-rata belanja harian, pengeluaran terbesar, serta perbandingan kategori semua waktu vs bulan ini.
- **Desain Responsif & PWA**: Sidebar desktop, drawer mobile + navigasi bawah, serta dukungan instalasi sebagai aplikasi PWA.

---

## Struktur Proyek

```text
dompi/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/     # AuthController, TransactionController, BudgetController
│   │   └── Resources/           # UserResource, TransactionResource, BudgetResource
│   ├── Models/                  # User, Transaction, Budget
│   ├── Policies/                # TransactionPolicy, BudgetPolicy
│   └── Providers/               # Rate limiter & URL reset kata sandi SPA
├── database/
│   ├── factories/               # UserFactory, TransactionFactory, BudgetFactory
│   ├── migrations/              # Tabel users, sessions, personal_access_tokens, transactions, budgets
│   └── seeders/                 # DatabaseSeeder (akun demo & data contoh)
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/          # AddTransactionModal, Charts, Layout, TransactionTable, ui
│   │   ├── context/             # AuthContext & definisi tipe autentikasi
│   │   ├── hooks/               # useAuth, useFinanceData
│   │   ├── lib/                 # api.ts (Sanctum client), finance.ts, navigation.ts, utils.ts
│   │   └── pages/               # AuthPage, Dashboard, HomeView, OtherViews
│   └── vite.config.ts           # Build output ke ../public/dompi + proxy /api saat dev
├── public/dompi/                # Hasil build produksi frontend yang disajikan oleh Laravel
├── routes/
│   ├── api.php                  # Endpoint REST API (/api/*)
│   └── web.php                  # Penyajian SPA Dompi (/ & fallback non-API)
└── tests/
    └── Feature/                 # AuthApiTest, TransactionApiTest, BudgetApiTest
```

---

## Prasyarat

- **PHP >= 8.3** dan **Composer**
- **Node.js >= 20** dan **npm**
- **MySQL** (atau **SQLite** jika ingin menjalankan tanpa server database terpisah)

---

## Instalasi & Menjalankan Proyek

### 1. Instalasi Cepat (SQLite / Default)

Untuk setup awal otomatis (instalasi dependensi PHP & frontend, menyalin `.env.example` ke `.env`, generate `APP_KEY`, migrasi database, dan build frontend):

```bash
composer run setup
```

> Catatan: `.env.example` menggunakan koneksi `sqlite` (`database/database.sqlite`). Jika ingin memakai MySQL, sesuaikan `.env` terlebih dahulu seperti langkah di bawah.

### 2. Instalasi Manual (Disarankan untuk MySQL)

1. **Instal dependensi backend dan frontend:**

   ```bash
   composer install
   npm install --prefix frontend
   ```

2. **Siapkan file `.env`:**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Konfigurasi database dan URL pada `.env`:**

   Untuk **MySQL** (pastikan database `dompi` sudah dibuat di MySQL):

   ```env
   APP_NAME=Dompi
   APP_URL=http://localhost:8000
   # FRONTEND_URL=http://localhost:8000

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=dompi
   DB_USERNAME=root
   DB_PASSWORD=
   ```

   Atau untuk **SQLite**:

   ```env
   DB_CONNECTION=sqlite
   ```

   > `MAIL_MAILER=log` digunakan secara default di lingkungan lokal, sehingga email tautan reset kata sandi akan tercatat ke `storage/logs/laravel.log`. Atur `FRONTEND_URL` jika frontend berjalan di origin berbeda (misalnya `http://localhost:5173` saat menjalankan Vite terpisah).

4. **Jalankan migrasi (dan seeder opsional untuk akun demo):**

   ```bash
   php artisan migrate
   php artisan db:seed
   ```

   Akun demo hasil `DatabaseSeeder`:
   - Email: `test@example.com`
   - Kata sandi: `password`

5. **Build frontend untuk disajikan langsung oleh Laravel:**

   ```bash
   npm run build --prefix frontend
   ```

---

## Mode Development & Produksi

### Mode Terintegrasi (Laravel + Vite HMR)

Menjalankan server Laravel (`http://localhost:8000`), queue listener, dan dev server Vite secara bersamaan:

```bash
composer run dev
```

Atau jalankan secara terpisah di dua terminal:

```bash
# Terminal 1 — Backend API (http://127.0.0.1:8000)
php artisan serve

# Terminal 2 — Frontend Dev Server (http://localhost:5173/dompi/)
npm run dev --prefix frontend
```

Vite dev server sudah dilengkapi proxy `/api` menuju `http://127.0.0.1:8000`. Jika ingin mengakses aplikasi langsung melalui `http://localhost:8000`, jalankan build produksi frontend (`npm run build --prefix frontend`) agar aset terbaru tersedia di `public/dompi/`.

---

## Dokumentasi API

Semua endpoint di bawah prefix `/api` menerima dan mengembalikan `application/json`. Endpoint terproteksi memerlukan header `Authorization: Bearer <token>`.

### Autentikasi & Profil

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| `POST` | `/api/register` | Publik (`throttle:auth`) | Mendaftar akun baru (`name`, `email`, `password` min. 8 karakter + huruf & angka) |
| `POST` | `/api/login` | Publik (`throttle:auth`) | Masuk dengan `email` & `password`, mengembalikan user dan Bearer token |
| `POST` | `/api/forgot-password` | Publik (`throttle:auth`) | Mengirim tautan reset kata sandi ke email terdaftar |
| `POST` | `/api/reset-password` | Publik (`throttle:auth`) | Mengatur ulang kata sandi (`token`, `email`, `password`, `password_confirmation`) |
| `GET` | `/api/user` | Sanctum | Mengambil data pengguna yang sedang masuk |
| `PUT` | `/api/user/profile` | Sanctum | Memperbarui nama tampilan (`name`) |
| `POST` | `/api/logout` | Sanctum | Menghapus access token aktif |

### Transaksi & Anggaran

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| `GET` | `/api/transactions` | Sanctum | Daftar transaksi pengguna (urut tanggal & ID terbaru) |
| `POST` | `/api/transactions` | Sanctum | Membuat transaksi baru (`type`, `amount`, `category`, `wallet`, `note`, `date` `YYYY-MM-DD`) |
| `GET` | `/api/transactions/{transaction}` | Sanctum | Detail transaksi milik pengguna |
| `PUT` / `PATCH` | `/api/transactions/{transaction}` | Sanctum | Memperbarui transaksi milik pengguna |
| `DELETE` | `/api/transactions/{transaction}` | Sanctum | Menghapus transaksi milik pengguna |
| `GET` | `/api/budgets` | Sanctum | Daftar anggaran bulanan pengguna per kategori |
| `POST` | `/api/budgets` | Sanctum | Menyimpan atau memperbarui batas anggaran kategori (`category`, `limit`) |
| `DELETE` | `/api/budgets/{budget}` | Sanctum | Menghapus anggaran milik pengguna |

---

## Pengujian & Kualitas Kode

```bash
# Backend Feature & Unit Tests (Pest)
php artisan test

# Format kode PHP (Laravel Pint)
vendor/bin/pint

# Lint frontend (Oxlint)
npm run lint --prefix frontend

# Type-check TypeScript & build produksi
npm run build --prefix frontend
```

---

## Deploy ke Vercel (Fullstack)

Proyek ini sudah dikonfigurasi untuk deploy fullstack di Vercel menggunakan `vercel.json` dan entrypoint `api/index.php` (`vercel-php@0.8.0`):
- Aset SPA hasil build di `public/dompi/` disajikan langsung melalui CDN Vercel (`/` dan fallback route SPA).
- Permintaan `/api/*` dan `/up` diteruskan ke serverless function PHP (`api/index.php`) dengan `storage` dan file cache diarahkan ke `/tmp`.

### Langkah Deploy

1. Siapkan database cloud eksternal (misalnya **TiDB Cloud / Aiven MySQL** atau **Neon / Supabase PostgreSQL**) dan jalankan migrasi satu kali dari lokal:

   ```bash
   php artisan migrate --force
   ```

2. Import repository ke **Vercel**, lalu tambahkan **Environment Variables** berikut di **Project Settings → Environment Variables**:

   - `APP_KEY`: hasil `php artisan key:generate --show`
   - `APP_URL`: URL deployment Vercel Anda (mis. `https://dompi-app.vercel.app`)
   - `FRONTEND_URL`: samakan dengan `APP_URL`
   - `CORS_ALLOWED_ORIGINS`: samakan dengan `APP_URL`
   - `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` (tambahkan `MYSQL_ATTR_SSL_CA` atau `DB_SSLMODE` jika database cloud mewajibkan SSL)
   - `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` (opsional, diperlukan agar tautan reset kata sandi terkirim ke email)

3. Deploy project melalui dashboard Vercel atau Vercel CLI (`vercel --prod`).

---

## Lisensi

Proyek ini menggunakan lisensi [MIT](https://opensource.org/licenses/MIT).

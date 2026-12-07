# Dompi Frontend — React + TypeScript + Vite

Antarmuka SPA untuk **Dompi (Dompet Pintar)** dengan gaya **Neo-Brutalist pastel**, dibangun menggunakan React 19, TypeScript, Vite 8, Tailwind CSS v4, Chart.js, dan `vite-plugin-pwa`. Frontend ini terhubung ke backend Laravel REST API (autentikasi token Laravel Sanctum).

## Konfigurasi

Salin `.env.example` menjadi `.env` (atau `.env.local`) bila perlu menyesuaikan URL API:

```env
VITE_API_URL=/api
```

Secara default, Vite dev server mem-proxy seluruh permintaan `/api/*` ke `http://127.0.0.1:8000` (konfigurasi di `vite.config.ts`).

## Perintah

```bash
npm install
npm run dev      # Dev server di http://localhost:5173/dompi/
npm run lint     # Oxlint
npm run build    # TypeScript check + build produksi ke ../public/dompi/
npm run preview  # Pratinjau hasil build
```

## Struktur Kode

```text
src/
├── App.tsx                     # Gerbang autentikasi & lazy-load Dashboard
├── components/                 # AddTransactionModal, Charts, Layout, TransactionTable, ui
├── context/                    # AuthContext & definisi tipe konteks autentikasi
├── hooks/                      # useAuth & useFinanceData
├── lib/
│   ├── api.ts                  # Client HTTP terpusat + manajemen token Sanctum
│   ├── finance.ts              # Tipe, kategori, dompet, format rupiah, agregasi grafik
│   ├── navigation.ts           # Daftar menu navigasi & tipe notifikasi
│   └── utils.ts                # Helper className
└── pages/                      # AuthPage, Dashboard, HomeView, OtherViews
```

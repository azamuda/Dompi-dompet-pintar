# Dompi — Dompet Pintar

Dashboard keuangan pribadi berbahasa Indonesia dengan gaya **Neo-Brutalist pastel**. Dibangun dengan React 19, TypeScript, Vite, Tailwind CSS v4, Chart.js, serta **Firebase Authentication** dan **Cloud Firestore** untuk penyimpanan cloud per pengguna.

## Fitur

- **Autentikasi sungguhan** — daftar, masuk, dan lupa kata sandi dengan email & kata sandi (Firebase Auth), lengkap dengan validasi formulir dan pesan error berbahasa Indonesia.
- **Dashboard** — kartu Total Saldo, Total Pemasukan, dan Total Pengeluaran yang dihitung real-time dari Firestore.
- **Grafik Chart.js** — grafik batang Arus Kas bulanan dan diagram donat Kategori pengeluaran.
- **Transaksi** — tabel riwayat, pencarian (Ctrl/⌘ + K), filter jenis & dompet, hapus transaksi, ekspor CSV.
- **Modal catat transaksi** — pemasukan/pengeluaran, kategori, dompet, tanggal, catatan; saldo dan daftar langsung ter-update lewat `onSnapshot`.
- **Dompet, Anggaran, Statistik, Pengaturan** — saldo per dompet, batas anggaran bulanan per kategori, insight ringkas, ubah nama profil.
- **Notifikasi** — peringatan anggaran yang hampir/telah habis dan transaksi terbaru.
- Sidebar responsif (drawer di mobile) + navigasi bawah, PWA auto-update.

## Menyiapkan Firebase

1. Buat proyek di [Firebase Console](https://console.firebase.google.com/).
2. **Authentication → Sign-in method** → aktifkan **Email/Password**.
3. **Firestore Database** → buat database (mode produksi).
4. **Project settings → Your apps** → tambahkan *Web app* dan salin konfigurasinya.
5. Salin `.env.example` menjadi `.env.local` lalu isi nilainya:

   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

6. Terapkan aturan keamanan Firestore dari `firestore.rules` (salin ke tab **Rules** di console, atau jalankan `npx firebase-tools deploy --only firestore:rules`).

## Jalankan

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## Struktur data Firestore

```
users/{uid}                       → { name, email, createdAt }
users/{uid}/transactions/{txId}   → { type: 'income'|'expense', amount, category, wallet, note, date: Timestamp, createdAt }
users/{uid}/budgets/{category}    → { category, limit, updatedAt }
```

Aturan di `firestore.rules` memastikan setiap pengguna hanya dapat membaca dan menulis datanya sendiri serta memvalidasi bentuk dokumen transaksi & anggaran.

## Struktur kode

```
src/
  App.tsx                     gerbang autentikasi
  lib/firebase.ts             inisialisasi Firebase + terjemahan error
  lib/finance.ts              tipe, kategori, format rupiah, agregasi
  context/AuthContext.tsx     login / register / reset / logout
  hooks/useFinanceData.ts     langganan real-time Firestore + CRUD
  components/                 UI dasar, Layout (sidebar & header), Charts, Modal, Tabel
  pages/                      AuthPage, Dashboard, HomeView, OtherViews
```

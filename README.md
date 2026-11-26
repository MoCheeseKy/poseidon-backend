# Poseidon Backend (`poseidon-backend`)

REST API backend untuk aplikasi smart parking **Poseidon (Tel-U Park)** berbasis **NestJS**, **Drizzle ORM**, **PostgreSQL**, dan **S3-compatible Object Storage**.

## Modul API (`src/modules/`)

- `auth` — Registrasi, login akun SSO kampus, dan autentikasi JWT.
- `parkings` — Data kantong parkir kampus dan status ketersediaan slot.
- `buildings` — Data gedung tujuan di Telkom University Bandung.
- `reports` — Pembuatan, riwayat, detail, pembatalan laporan, serta unggahan foto bukti ke S3 (`storage`).
- `analytics` — Rekap okupansi, puncak kepadatan, dan pola waktu tersibuk.
- `notifications` — Daftar notifikasi pengguna dan status baca.
- `profile` — Manajemen profil pengguna, preferensi notifikasi, lokasi favorit, serta CRUD kendaraan terdaftar (`POST`, `PATCH`, `DELETE`).

## Perintah Pengembangan

```bash
npm install
cp .env.example .env

# Sinkronisasi skema & seed data awal
npm run db:push
npm run db:seed

# Jalankan server pengembangan
npm run start:dev
```

Dokumentasi interaktif Swagger tersedia di `/api/docs` saat server berjalan.

## Build, Lint & Test

```bash
npm run build
npm test
npm run lint
```

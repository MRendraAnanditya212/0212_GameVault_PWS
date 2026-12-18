# GameVault Web Service API (`0212_GameVault_PWS`)

> **Final Project Pengembangan Web Service (PWS) 2026**
> **Author:** MRendraAnanditya212 (NIM Belakang: `0212`)
> **Tema:** Entertainment & Gaming Information Hub (Terhubung dengan Proyek PAM Mobile `GameVault`)

**GameVault Web Service API** adalah backend REST API berbasis **Node.js**, **Express.js**, dan **Sequelize ORM (PostgreSQL / Supabase)** yang dilengkapi autentikasi **JWT (Access & Refresh Token)**, otorisasi berbasis role (`ADMIN` & `USER`), dokumentasi interaktif **Swagger / OpenAPI (`/api-docs`)**, serta siap di-deploy ke **Vercel**.

---

## Berkas & Link Pengumpulan

- **Repository GitHub:** https://github.com/MRendraAnanditya212/0212_GameVault_PWS
- **Link Vercel (Production API):** *(akan diisi setelah deployment)*
- **Link Swagger UI:** *(akan diisi setelah deployment, endpoint `/api-docs`)*
- **Link ERD (Google Docs):** *(akan diisi)*
- **Link Use Case Diagram (Google Docs):** *(akan diisi)*

---

## Tech Stack & Arsitektur

- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (Supabase Cloud) + Sequelize ORM (`dialectModule: pg`)
- **Keamanan:** `bcryptjs` (password hashing), `jsonwebtoken` (Access & Refresh Token), `authMiddleware` + RBAC (`ADMIN` / `USER`)
- **Dokumentasi API:** Swagger UI berbasis CDN (`/api-docs`) dan spesifikasi OpenAPI 3.0.3 (`/openapi.json`)
- **Deployment:** Vercel Serverless (lazy database initialization di `index.js`)

---

## Menjalankan di Lokal

1. Clone repository dan masuk ke direktori proyek.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi PostgreSQL dan secret JWT:
   ```bash
   cp .env.example .env
   ```
4. Jalankan server lokal:
   ```bash
   npm start
   ```
5. Akses endpoint root di `http://localhost:3000/` dan dokumentasi Swagger UI di `http://localhost:3000/api-docs`.

---

## Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **GameVault Web Service** berdasarkan riwayat git commit:

### 🗓️ Week 1 (18 Desember 2026) — *Inisialisasi Proyek & Konfigurasi Database*
* **Inisialisasi Proyek & Dependensi** (`9c0cd10`): Inisialisasi repository `0212_GameVault_PWS`, setup `package.json` dengan Express.js, Sequelize ORM, `pg`, `bcryptjs`, `jsonwebtoken`, `dotenv`, dan `cors`.
* **Konfigurasi Lingkungan & Keamanan Git** (`5c4761a`): Penambahan `.gitignore` dan `.env.example` untuk memisahkan kredensial lokal/produksi (Supabase `POSTGRES_URL` dan JWT secrets).
* **Konfigurasi Sequelize & Koneksi Supabase** (`c9391a9`): Pembuatan `.sequelizerc`, `config/config.js` (mode `development` dan `production` SSL Supabase), serta `config/db.js` untuk autentikasi dan sinkronisasi database.
* **Entry Point Ramah Vercel & Lazy DB Init** (`9225460`): Pembuatan `index.js` dengan middleware lazy database initialization, CORS, JSON body parser, dan ekspor `module.exports = app` untuk deployment serverless Vercel.

---

## Struktur Direktori

```text
0212_GameVault_PWS/
├── config/
│   ├── config.js       # Konfigurasi Sequelize (development & production Supabase)
│   └── db.js           # Helper autentikasi dan sinkronisasi database
├── .env.example        # Contoh environment variables
├── .gitignore
├── .sequelizerc
├── index.js            # Entry point Express dengan lazy DB initialization
├── package.json
└── README.md
```

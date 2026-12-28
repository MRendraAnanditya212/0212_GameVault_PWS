# GameVault Web Service API (`0212_GameVault_PWS`)

> **Final Project Pengembangan Web Service (PWS) 2026**
> **Author:** MRendraAnanditya212 (NIM Belakang: `0212`)
> **Tema:** Entertainment & Gaming Information Hub (Terhubung dengan Proyek PAM Mobile `GameVault`)

**GameVault Web Service API** adalah backend REST API berbasis **Node.js**, **Express.js**, dan **Sequelize ORM (PostgreSQL / Supabase)** yang dilengkapi autentikasi **JWT (Access & Refresh Token)**, otorisasi berbasis role (`ADMIN` & `USER`), dokumentasi interaktif **Swagger / OpenAPI (`/api-docs`)**, serta siap di-deploy ke **Vercel**.

---

## Berkas & Link Pengumpulan

- **Repository GitHub:** https://github.com/MRendraAnanditya212/0212_GameVault_PWS
- **Link Vercel (Production API):** https://0212-gamevault-pws.vercel.app
- **Link Swagger UI:** https://0212-gamevault-pws.vercel.app/api-docs
- **Link OpenAPI JSON:** https://0212-gamevault-pws.vercel.app/openapi.json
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

## Daftar Endpoint Utama (`/api`)

| Grup | Method | Endpoint | Akses |
| :--- | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | Publik |
| Auth | `POST` | `/api/auth/register` | Publik |
| Auth | `POST` | `/api/auth/login` | Publik |
| Auth | `POST` | `/api/auth/refresh` | Publik |
| Auth | `POST` | `/api/auth/logout` | Bearer JWT |
| Auth | `GET` | `/api/auth/me` | Bearer JWT |
| Collections | `GET` | `/api/v1/collections` | Bearer JWT |
| Collections | `GET` | `/api/v1/collections/:id` | Bearer JWT |
| Collections | `POST` | `/api/v1/collections` | Bearer JWT (`ADMIN`) |
| Collections | `PUT` | `/api/v1/collections/:id` | Bearer JWT (`ADMIN`) |
| Collections | `DELETE` | `/api/v1/collections/:id` | Bearer JWT (`ADMIN`) |
| Collection Games | `POST` | `/api/v1/collections/:id/games` | Bearer JWT (`ADMIN`) |
| Collection Games | `DELETE` | `/api/v1/collections/:id/games/:entryId` | Bearer JWT (`ADMIN`) |
| Reviews | `GET` | `/api/v1/reviews` | Bearer JWT |
| Reviews | `POST` | `/api/v1/reviews` | Bearer JWT |
| Reviews | `PUT` | `/api/v1/reviews/:id` | Bearer JWT (Penulis) |
| Reviews | `DELETE` | `/api/v1/reviews/:id` | Bearer JWT (Penulis/`ADMIN`) |
| Wishlists | `GET` | `/api/v1/wishlists` | Bearer JWT |
| Wishlists | `POST` | `/api/v1/wishlists` | Bearer JWT |
| Wishlists | `PUT` | `/api/v1/wishlists/:id` | Bearer JWT (Pemilik) |
| Wishlists | `DELETE` | `/api/v1/wishlists/:id` | Bearer JWT (Pemilik) |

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
4. Jalankan smoke test (Swagger, OpenAPI, routing, dan proteksi JWT tanpa database):
   ```bash
   npm test
   ```
5. Jalankan server lokal:
   ```bash
   npm start
   ```
6. Akses endpoint root di `http://localhost:3000/`, OpenAPI JSON di `http://localhost:3000/openapi.json`, dan Swagger UI di `http://localhost:3000/api-docs`.

---

## Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **GameVault Web Service** berdasarkan riwayat git commit:

### 🗓️ Week 1 (18 Desember 2026) — *Inisialisasi Proyek & Konfigurasi Database*
* **Inisialisasi Proyek & Dependensi** (`9c0cd10`): Inisialisasi repository `0212_GameVault_PWS`, setup `package.json` dengan Express.js, Sequelize ORM, `pg`, `bcryptjs`, `jsonwebtoken`, `dotenv`, dan `cors`.
* **Konfigurasi Lingkungan & Keamanan Git** (`5c4761a`): Penambahan `.gitignore` dan `.env.example` untuk memisahkan kredensial lokal/produksi (Supabase `POSTGRES_URL` dan JWT secrets).
* **Konfigurasi Sequelize & Koneksi Supabase** (`c9391a9`): Pembuatan `.sequelizerc`, `config/config.js` (mode `development` dan `production` SSL Supabase), serta `config/db.js` untuk autentikasi dan sinkronisasi database.
* **Entry Point Ramah Vercel & Lazy DB Init** (`9225460`): Pembuatan `index.js` dengan middleware lazy database initialization, CORS, JSON body parser, dan ekspor `module.exports = app` untuk deployment serverless Vercel.
* **Dokumentasi Awal README** (`6fe9cff`): Pembuatan `README.md` dengan format Weekly Progress mengikuti proyek Mobile `GameVault`.

### 🗓️ Week 2 (19 Desember 2026) — *Model Sequelize & Relasi Entitas*
* **Model User** (`dba3d74`): Pembuatan `models/user.js` beserta validasi role (`ADMIN`/`USER`), email & gamer tag unik, dan relasi ke koleksi, ulasan, serta wishlist.
* **Model Curated Collection** (`2d1a8b5`): Pembuatan `models/curatedCollection.js` untuk koleksi kurasi admin.
* **Model Collection Game** (`5d96efb`): Pembuatan `models/collectionGame.js` sebagai entri game dalam koleksi kurasi dengan unique index `(collection_id, rawg_game_id)`.
* **Model Game Review** (`36e8325`): Pembuatan `models/gameReview.js` untuk ulasan & rating komunitas (`PLAYING`/`COMPLETED`/`DROPPED`).
* **Model User Wishlist** (`b1f65ca`): Pembuatan `models/userWishlist.js` untuk wishlist/backlog pribadi (`HIGH`/`MEDIUM`/`LOW`).
* **Loader Model & Relasi** (`905351f`): Pembuatan `models/index.js` dengan `dialectModule: pg` untuk bundler Vercel dan registrasi otomatis seluruh asosiasi antarmodel.

### 🗓️ Week 3 (28 Desember 2026) — *Controller, Routing, Swagger/OpenAPI & Smoke Test*
* **Keamanan, Helper & Autentikasi** (`fc658f6`, `ad368bc`, `1e50080`, `78281b2`): Pembuatan `authMiddleware` (JWT Bearer & RBAC `requireRole`), helper `parsePositiveInt` & `sendApiError`, `authController` (register, login, refresh, logout, me), dan `routes/authRoutes.js`.
* **Fitur Curated Collections** (`7e7b83c`, `9258d47`): Pembuatan `collectionController` (CRUDS koleksi + tambah/hapus game) dan `routes/collectionRoutes.js` dengan proteksi role `ADMIN` untuk mutasi.
* **Fitur Reviews, Wishlists & Router Utama** (`d263bd4`, `074d042`, `0b6d032`, `8930d9c`, `990b3d3`): Pembuatan controller & routing untuk `game_reviews` dan `user_wishlists` beserta integrasi seluruh router dan endpoint `/api/health` di `routes/api.js`.
* **Dokumentasi Swagger / OpenAPI & Smoke Test** (`8cf6e05`, `3ec43e7`, `9b70c48`): Pembuatan `docs/swagger.js` berbasis CDN, `docs/openapi.json` (OpenAPI 3.0.3 untuk 21 operasi), pemasangan di `index.js` sebelum lazy DB init, serta `tests/swagger.test.js` (`npm test` lulus).

---

## Struktur Direktori

```text
0212_GameVault_PWS/
├── config/
│   ├── config.js               # Konfigurasi Sequelize (development & production Supabase)
│   └── db.js                   # Helper autentikasi dan sinkronisasi database
├── controller/
│   ├── authController.js
│   ├── collectionController.js
│   ├── reviewController.js
│   └── wishlistController.js
├── docs/
│   ├── openapi.json            # Spesifikasi OpenAPI 3.0.3 (21 operasi)
│   └── swagger.js              # Swagger UI berbasis CDN (/api-docs & /openapi.json)
├── middleware/
│   └── authMiddleware.js       # Verifikasi JWT Bearer & RBAC role
├── models/
│   ├── collectionGame.js
│   ├── curatedCollection.js
│   ├── gameReview.js
│   ├── index.js                # Loader model dengan dialectModule: pg
│   ├── user.js
│   └── userWishlist.js
├── routes/
│   ├── api.js                  # Router utama /api & /health
│   ├── authRoutes.js
│   ├── collectionRoutes.js
│   ├── reviewRoutes.js
│   └── wishlistRoutes.js
├── tests/
│   └── swagger.test.js         # Smoke test dokumentasi, routing, dan JWT
├── utils/
│   └── apiHelper.js            # Helper parsing ID dan error handler Sequelize
├── .env.example
├── .gitignore
├── .sequelizerc
├── index.js                    # Entry point Express dengan lazy DB initialization
├── package.json
└── README.md
```

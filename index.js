require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");

const app = express();

// Middleware global untuk CORS dan parsing body JSON/URL-encoded.
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dokumentasi Swagger/OpenAPI dapat diakses tanpa login dan tanpa koneksi database.
app.use(require("./docs/swagger"));

// Endpoint root untuk verifikasi cepat status layanan tanpa koneksi database.
app.get("/", (_req, res) => {
  res.json({
    status: "success",
    message: "GameVault Web Service API aktif.",
    docs: "/api-docs",
  });
});

// Lazy database initialization agar cold start di Vercel serverless tetap stabil.
let databaseReady = false;
let databasePromise = null;

app.use(async (_req, res, next) => {
  try {
    if (!databaseReady) {
      if (!databasePromise) {
        databasePromise = connectDatabase();
      }
      await databasePromise;
      databaseReady = true;
    }
    next();
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    databasePromise = null;

    return res.status(500).json({
      status: "error",
      message: "Database initialization failed.",
    });
  }
});

app.use("/api", require("./routes/api"));

// Jalankan server hanya ketika dieksekusi langsung di lokal (bukan saat diimpor Vercel).
if (require.main === module && !process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`GameVault API berjalan di http://localhost:${port}`);
    console.log(`Swagger UI: http://localhost:${port}/api-docs`);
  });
}

module.exports = app;

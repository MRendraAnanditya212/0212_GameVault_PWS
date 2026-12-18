require("dotenv").config();

// Konfigurasi database untuk lingkungan lokal (development).
const development = {
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASS || "postgres",
  database: process.env.DB_DATABASE || "gamevault_db",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  dialect: process.env.DB_DIALECT || "postgres",
  logging: false,
};

// Konfigurasi database cloud Supabase untuk deployment Vercel (production).
const production = {
  use_env_variable: "POSTGRES_URL",
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
};

module.exports = {
  development,
  production,
};

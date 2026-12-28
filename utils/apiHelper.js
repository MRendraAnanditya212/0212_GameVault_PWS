/**
 * Mengubah nilai menjadi integer positif, atau mengembalikan null jika tidak valid.
 */
function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

/**
 * Menangani error Sequelize secara konsisten agar HTTP status code akurat.
 */
function sendApiError(res, err, fallbackMessage) {
  if (err.name === "SequelizeUniqueConstraintError" || err.code === "23505") {
    return res.status(409).json({
      status: "error",
      message: "Data tersebut sudah tersedia.",
    });
  }
  if (err.name === "SequelizeForeignKeyConstraintError" || err.code === "23503") {
    return res.status(404).json({
      status: "error",
      message: "Data referensi tidak ditemukan.",
    });
  }
  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({
      status: "error",
      message: err.errors?.[0]?.message || "Input tidak valid.",
    });
  }

  console.error(fallbackMessage, err.message);
  return res.status(500).json({
    status: "error",
    message: fallbackMessage,
  });
}

module.exports = { parsePositiveInt, sendApiError };

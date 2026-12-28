const express = require("express");
const { sequelize } = require("../models");
const authRoutes = require("./authRoutes");
const collectionRoutes = require("./collectionRoutes");
const reviewRoutes = require("./reviewRoutes");
const wishlistRoutes = require("./wishlistRoutes");

const router = express.Router();

// Health check untuk memverifikasi status API dan koneksi PostgreSQL.
router.get("/health", async (_req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({ status: "ok", service: "gamevault-api", database: "connected" });
  } catch (err) {
    return res.status(500).json({
      status: "error",
      service: "gamevault-api",
      message: err.message,
    });
  }
});

router.use("/auth", authRoutes);
router.use("/v1/collections", collectionRoutes);
router.use("/v1/reviews", reviewRoutes);
router.use("/v1/wishlists", wishlistRoutes);

module.exports = router;

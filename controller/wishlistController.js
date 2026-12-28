const { Op, Sequelize } = require("sequelize");
const { UserWishlist } = require("../models");
const { parsePositiveInt, sendApiError } = require("../utils/apiHelper");

const VALID_PRIORITIES = new Set(["HIGH", "MEDIUM", "LOW"]);

exports.getAll = async (req, res) => {
  const priority = String(req.query.priority || "").trim().toUpperCase();
  if (priority && !VALID_PRIORITIES.has(priority)) {
    return res.status(400).json({
      status: "error",
      message: "Prioritas wishlist tidak valid.",
    });
  }

  try {
    const where = { user_id: req.user.id_user };
    const search = String(req.query.search || "").trim();

    if (search) {
      where[Op.or] = [
        { game_title: { [Op.iLike]: `%${search}%` } },
        { notes: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (priority) where.priority_level = priority;

    const wishlists = await UserWishlist.findAll({
      where,
      order: [
        [
          Sequelize.literal(
            "CASE priority_level WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END"
          ),
          "ASC",
        ],
        ["updated_at", "DESC"],
      ],
    });

    return res.json({ status: "success", data: { wishlists } });
  } catch (err) {
    return sendApiError(res, err, "Gagal memuat wishlist.");
  }
};

exports.create = async (req, res) => {
  const { rawg_game_id, game_title, cover_image, released_date, metacritic_score, notes } =
    req.body;
  const rawgGameId = parsePositiveInt(rawg_game_id);
  const score =
    metacritic_score == null || metacritic_score === "" ? null : Number(metacritic_score);
  const priority = String(req.body.priority_level || "MEDIUM").trim().toUpperCase();

  if (
    !rawgGameId ||
    typeof game_title !== "string" ||
    !game_title.trim() ||
    !VALID_PRIORITIES.has(priority) ||
    (score !== null && (!Number.isInteger(score) || score < 0 || score > 100))
  ) {
    return res.status(400).json({
      status: "error",
      message: "ID game, judul, prioritas, atau skor Metacritic tidak valid.",
    });
  }

  try {
    const created = await UserWishlist.create({
      user_id: req.user.id_user,
      rawg_game_id: rawgGameId,
      game_title: game_title.trim(),
      cover_image: String(cover_image || "").trim() || null,
      released_date: String(released_date || "").trim() || null,
      metacritic_score: score,
      priority_level: priority,
      notes: String(notes || "").trim() || null,
    });

    return res.status(201).json({ status: "success", data: created });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        status: "error",
        message: "Game sudah ada di wishlist Anda.",
      });
    }
    return sendApiError(res, err, "Gagal menyimpan game ke wishlist.");
  }
};

exports.update = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const priority = String(req.body.priority_level || "").trim().toUpperCase();
  const notes = req.body.notes == null ? "" : String(req.body.notes).trim();

  if (!id || !VALID_PRIORITIES.has(priority)) {
    return res.status(400).json({
      status: "error",
      message: "ID wishlist atau prioritas tidak valid.",
    });
  }

  try {
    const wishlist = await UserWishlist.findByPk(id);
    if (!wishlist) {
      return res.status(404).json({ status: "error", message: "Wishlist tidak ditemukan." });
    }
    if (wishlist.user_id !== req.user.id_user) {
      return res.status(403).json({
        status: "error",
        message: "Wishlist ini milik pengguna lain.",
      });
    }

    await wishlist.update({
      priority_level: priority,
      notes: notes || null,
    });

    return res.json({ status: "success", data: wishlist });
  } catch (err) {
    return sendApiError(res, err, "Gagal memperbarui wishlist.");
  }
};

exports.remove = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ status: "error", message: "ID wishlist tidak valid." });
  }

  try {
    const wishlist = await UserWishlist.findByPk(id);
    if (!wishlist) {
      return res.status(404).json({ status: "error", message: "Wishlist tidak ditemukan." });
    }
    if (wishlist.user_id !== req.user.id_user) {
      return res.status(403).json({
        status: "error",
        message: "Wishlist ini milik pengguna lain.",
      });
    }

    await wishlist.destroy();
    return res.json({ status: "success", message: "Game dihapus dari wishlist." });
  } catch (err) {
    return sendApiError(res, err, "Gagal menghapus wishlist.");
  }
};

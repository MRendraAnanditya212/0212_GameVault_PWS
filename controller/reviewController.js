const { Op } = require("sequelize");
const { GameReview, User } = require("../models");
const { parsePositiveInt, sendApiError } = require("../utils/apiHelper");

const VALID_PLAY_STATUSES = new Set(["PLAYING", "COMPLETED", "DROPPED"]);

function validateReview(body) {
  const rawgGameId = parsePositiveInt(body.rawg_game_id);
  const ratingScore = Number(body.rating_score);
  const ratingDecimals = (String(body.rating_score || "").split(".")[1] || "").replace(/0+$/, "");
  const playStatus = String(body.play_status || "").toUpperCase();
  const gameTitle = String(body.game_title || "").trim();
  const reviewText = String(body.review_text || "").trim();

  if (
    !rawgGameId ||
    !gameTitle ||
    !Number.isFinite(ratingScore) ||
    ratingScore < 1 ||
    ratingScore > 5 ||
    ratingDecimals.length > 1 ||
    !VALID_PLAY_STATUSES.has(playStatus) ||
    reviewText.length < 5
  ) {
    return {
      error:
        "Judul dan ID game wajib diisi, rating harus 1.0–5.0, status harus valid, dan ulasan minimal 5 karakter.",
    };
  }

  return { value: { rawgGameId, ratingScore, playStatus, gameTitle, reviewText } };
}

exports.getAll = async (req, res) => {
  const status = String(req.query.play_status || "").trim().toUpperCase();
  const gameId =
    req.query.rawg_game_id == null ? null : parsePositiveInt(req.query.rawg_game_id);

  if ((status && !VALID_PLAY_STATUSES.has(status)) || (req.query.rawg_game_id != null && !gameId)) {
    return res.status(400).json({
      status: "error",
      message: "Filter status atau ID game tidak valid.",
    });
  }

  try {
    const where = {};
    const search = String(req.query.search || "").trim();

    if (search) {
      where[Op.or] = [
        { game_title: { [Op.iLike]: `%${search}%` } },
        { review_text: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (status) where.play_status = status;
    if (gameId) where.rawg_game_id = gameId;
    if (String(req.query.mine || "").toLowerCase() === "true") {
      where.user_id = req.user.id_user;
    }

    const rows = await GameReview.findAll({
      where,
      include: [{ model: User, as: "author", attributes: ["gamer_tag"] }],
      order: [["updated_at", "DESC"]],
    });

    const reviews = rows.map((row) => {
      const { author, ...plain } = row.toJSON();
      return { ...plain, gamer_tag: author?.gamer_tag || "" };
    });

    return res.json({ status: "success", data: { reviews } });
  } catch (err) {
    return sendApiError(res, err, "Gagal memuat ulasan.");
  }
};

exports.create = async (req, res) => {
  const validated = validateReview(req.body);
  if (validated.error) {
    return res.status(400).json({ status: "error", message: validated.error });
  }

  try {
    const { rawgGameId, ratingScore, playStatus, gameTitle, reviewText } = validated.value;
    const created = await GameReview.create({
      user_id: req.user.id_user,
      rawg_game_id: rawgGameId,
      game_title: gameTitle,
      rating_score: ratingScore,
      play_status: playStatus,
      review_text: reviewText,
    });

    return res.status(201).json({ status: "success", data: created });
  } catch (err) {
    return sendApiError(res, err, "Gagal membuat ulasan.");
  }
};

exports.update = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ status: "error", message: "ID ulasan tidak valid." });
  }

  const validated = validateReview(req.body);
  if (validated.error) {
    return res.status(400).json({ status: "error", message: validated.error });
  }

  try {
    const review = await GameReview.findByPk(id);
    if (!review) {
      return res.status(404).json({ status: "error", message: "Ulasan tidak ditemukan." });
    }
    if (review.user_id !== req.user.id_user) {
      return res.status(403).json({
        status: "error",
        message: "Hanya penulis ulasan yang dapat mengubahnya.",
      });
    }

    const { rawgGameId, ratingScore, playStatus, gameTitle, reviewText } = validated.value;
    await review.update({
      rawg_game_id: rawgGameId,
      game_title: gameTitle,
      rating_score: ratingScore,
      play_status: playStatus,
      review_text: reviewText,
    });

    return res.json({ status: "success", data: review });
  } catch (err) {
    return sendApiError(res, err, "Gagal memperbarui ulasan.");
  }
};

exports.remove = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ status: "error", message: "ID ulasan tidak valid." });
  }

  try {
    const review = await GameReview.findByPk(id);
    if (!review) {
      return res.status(404).json({ status: "error", message: "Ulasan tidak ditemukan." });
    }
    if (review.user_id !== req.user.id_user && req.user.role !== "ADMIN") {
      return res.status(403).json({
        status: "error",
        message: "Hanya penulis atau ADMIN yang dapat menghapus ulasan.",
      });
    }

    await review.destroy();
    return res.json({ status: "success", message: "Ulasan berhasil dihapus." });
  } catch (err) {
    return sendApiError(res, err, "Gagal menghapus ulasan.");
  }
};

const { Op } = require("sequelize");
const { CuratedCollection, CollectionGame, User } = require("../models");
const { parsePositiveInt, sendApiError } = require("../utils/apiHelper");

function hasRequiredCollectionFields(body) {
  return [body.title, body.category_tag, body.description].every(
    (v) => typeof v === "string" && v.trim().length > 0
  );
}

exports.getAll = async (req, res) => {
  try {
    const where = {};
    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (category) {
      where.category_tag = { [Op.iLike]: category };
    }

    const rows = await CuratedCollection.findAll({
      where,
      include: [
        { model: User, as: "curator", attributes: ["gamer_tag"] },
        { model: CollectionGame, as: "games", attributes: ["id_entry"] },
      ],
      order: [["created_at", "DESC"]],
    });

    const collections = rows.map((row) => {
      const { curator, games, ...plain } = row.toJSON();
      return {
        ...plain,
        curator_name: curator?.gamer_tag || "",
        game_count: games ? games.length : 0,
      };
    });

    return res.json({ status: "success", data: { collections } });
  } catch (err) {
    return sendApiError(res, err, "Gagal memuat koleksi kurasi.");
  }
};

exports.getById = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ status: "error", message: "ID koleksi tidak valid." });
  }

  try {
    const row = await CuratedCollection.findByPk(id, {
      include: [
        { model: User, as: "curator", attributes: ["gamer_tag"] },
        {
          model: CollectionGame,
          as: "games",
          attributes: ["id_entry", "rawg_game_id", "game_title", "cover_image", "curator_note"],
        },
      ],
      order: [[{ model: CollectionGame, as: "games" }, "id_entry", "ASC"]],
    });

    if (!row) {
      return res.status(404).json({ status: "error", message: "Koleksi tidak ditemukan." });
    }

    const { curator, games = [], ...plain } = row.toJSON();
    return res.json({
      status: "success",
      data: {
        ...plain,
        curator_name: curator?.gamer_tag || "",
        game_count: games.length,
        games,
      },
    });
  } catch (err) {
    return sendApiError(res, err, "Gagal memuat detail koleksi.");
  }
};

exports.create = async (req, res) => {
  if (!hasRequiredCollectionFields(req.body)) {
    return res.status(400).json({
      status: "error",
      message: "Judul, kategori, dan deskripsi wajib diisi.",
    });
  }

  try {
    const { title, category_tag, description, banner_url } = req.body;
    const created = await CuratedCollection.create({
      title: title.trim(),
      category_tag: category_tag.trim(),
      description: description.trim(),
      banner_url: String(banner_url || "").trim() || null,
      created_by: req.user.id_user,
    });

    return res.status(201).json({ status: "success", data: created });
  } catch (err) {
    return sendApiError(res, err, "Gagal membuat koleksi.");
  }
};

exports.update = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id || !hasRequiredCollectionFields(req.body)) {
    return res.status(400).json({
      status: "error",
      message: "ID, judul, kategori, dan deskripsi wajib valid.",
    });
  }

  try {
    const collection = await CuratedCollection.findByPk(id);
    if (!collection) {
      return res.status(404).json({ status: "error", message: "Koleksi tidak ditemukan." });
    }

    const { title, category_tag, description, banner_url } = req.body;
    await collection.update({
      title: title.trim(),
      category_tag: category_tag.trim(),
      description: description.trim(),
      banner_url: String(banner_url || "").trim() || null,
    });

    return res.json({ status: "success", data: collection });
  } catch (err) {
    return sendApiError(res, err, "Gagal memperbarui koleksi.");
  }
};

exports.remove = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ status: "error", message: "ID koleksi tidak valid." });
  }

  try {
    const deleted = await CuratedCollection.destroy({ where: { id_collection: id } });
    if (!deleted) {
      return res.status(404).json({ status: "error", message: "Koleksi tidak ditemukan." });
    }
    return res.json({ status: "success", message: "Koleksi berhasil dihapus." });
  } catch (err) {
    return sendApiError(res, err, "Gagal menghapus koleksi.");
  }
};

exports.addGame = async (req, res) => {
  const collectionId = parsePositiveInt(req.params.id);
  const gameId = parsePositiveInt(req.body.rawg_game_id);
  const { game_title, cover_image, curator_note } = req.body;

  if (!collectionId || !gameId || typeof game_title !== "string" || !game_title.trim()) {
    return res.status(400).json({
      status: "error",
      message: "ID koleksi, ID game, dan judul game wajib valid.",
    });
  }

  try {
    const created = await CollectionGame.create({
      collection_id: collectionId,
      rawg_game_id: gameId,
      game_title: game_title.trim(),
      cover_image: String(cover_image || "").trim() || null,
      curator_note: String(curator_note || "").trim() || null,
    });

    return res.status(201).json({ status: "success", data: created });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ status: "error", message: "Game sudah ada di koleksi ini." });
    }
    if (err.name === "SequelizeForeignKeyConstraintError") {
      return res.status(404).json({ status: "error", message: "Koleksi tidak ditemukan." });
    }
    return sendApiError(res, err, "Gagal menambahkan game ke koleksi.");
  }
};

exports.removeGame = async (req, res) => {
  const collectionId = parsePositiveInt(req.params.id);
  const entryId = parsePositiveInt(req.params.entryId);
  if (!collectionId || !entryId) {
    return res.status(400).json({
      status: "error",
      message: "ID koleksi atau entri tidak valid.",
    });
  }

  try {
    const deleted = await CollectionGame.destroy({
      where: { id_entry: entryId, collection_id: collectionId },
    });
    if (!deleted) {
      return res.status(404).json({ status: "error", message: "Entri game tidak ditemukan." });
    }
    return res.json({ status: "success", message: "Entri game berhasil dihapus." });
  } catch (err) {
    return sendApiError(res, err, "Gagal menghapus entri game.");
  }
};

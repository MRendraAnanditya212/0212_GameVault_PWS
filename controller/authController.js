const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");
const { User } = require("../models");
const { sendApiError } = require("../utils/apiHelper");

const JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || "gamevault_super_secret_access_key_2026";
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || "gamevault_super_secret_refresh_key_2026";
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

const SAFE_USER_ATTRIBUTES = [
  "id_user",
  "nama_lengkap",
  "email",
  "gamer_tag",
  "role",
  "created_at",
];

function generateTokens(user) {
  const accessToken = jwt.sign(
    {
      id_user: user.id_user,
      email: user.email,
      gamer_tag: user.gamer_tag,
      role: user.role,
    },
    JWT_ACCESS_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRES_IN }
  );

  const refreshToken = jwt.sign({ id_user: user.id_user }, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  });

  return { accessToken, refreshToken };
}

function toSafeUser(user) {
  return {
    id_user: user.id_user,
    nama_lengkap: user.nama_lengkap,
    email: user.email,
    gamer_tag: user.gamer_tag,
    role: user.role,
    created_at: user.created_at,
  };
}

exports.register = async (req, res) => {
  try {
    const { nama_lengkap, email, password, gamer_tag } = req.body;
    if (!nama_lengkap || !email || !password || !gamer_tag) {
      return res.status(400).json({
        status: "error",
        message: "Nama lengkap, email, gamer tag, dan password wajib diisi.",
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        status: "error",
        message: "Password minimal harus terdiri dari 6 karakter.",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedTag = String(gamer_tag).trim();

    const existing = await User.findOne({
      where: {
        [Op.or]: [
          { email: { [Op.iLike]: normalizedEmail } },
          { gamer_tag: { [Op.iLike]: normalizedTag } },
        ],
      },
      attributes: ["id_user"],
    });
    if (existing) {
      return res.status(409).json({
        status: "error",
        message: "Email atau Gamer Tag sudah terdaftar.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Role selalu ditetapkan sebagai USER pada registrasi publik.
    const newUser = await User.create({
      nama_lengkap: String(nama_lengkap).trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      gamer_tag: normalizedTag,
      role: "USER",
    });

    const tokens = generateTokens(newUser);
    await newUser.update({ refresh_token: tokens.refreshToken });

    return res.status(201).json({
      status: "success",
      message: "Registrasi akun GameVault berhasil.",
      data: {
        user: toSafeUser(newUser),
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      },
    });
  } catch (err) {
    return sendApiError(res, err, "Gagal melakukan registrasi.");
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email dan password wajib diisi.",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({
      where: { email: { [Op.iLike]: normalizedEmail } },
    });

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        status: "error",
        message: "Email atau password tidak sesuai.",
      });
    }

    const tokens = generateTokens(user);
    await user.update({ refresh_token: tokens.refreshToken });

    return res.json({
      status: "success",
      message: "Login berhasil.",
      data: {
        user: toSafeUser(user),
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      },
    });
  } catch (err) {
    return sendApiError(res, err, "Gagal melakukan login.");
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(400).json({
        status: "error",
        message: "Refresh token wajib disertakan.",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(refresh_token, JWT_REFRESH_SECRET);
    } catch (_err) {
      return res.status(401).json({
        status: "error",
        message: "Refresh token tidak valid atau sudah kedaluwarsa.",
      });
    }

    const user = await User.findByPk(decoded.id_user);
    if (!user || user.refresh_token !== refresh_token) {
      return res.status(401).json({
        status: "error",
        message: "Sesi refresh token tidak ditemukan atau telah dicabut.",
      });
    }

    const tokens = generateTokens(user);
    await user.update({ refresh_token: tokens.refreshToken });

    return res.json({
      status: "success",
      message: "Token berhasil diperbarui.",
      data: {
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      },
    });
  } catch (err) {
    return sendApiError(res, err, "Gagal memperbarui token.");
  }
};

exports.logout = async (req, res) => {
  try {
    await User.update(
      { refresh_token: null },
      { where: { id_user: req.user.id_user } }
    );
    return res.json({
      status: "success",
      message: "Logout berhasil dan refresh token telah dihapus.",
    });
  } catch (err) {
    return sendApiError(res, err, "Gagal melakukan logout.");
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id_user, {
      attributes: SAFE_USER_ATTRIBUTES,
    });
    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "Pengguna tidak ditemukan.",
      });
    }
    return res.json({ status: "success", data: user });
  } catch (err) {
    return sendApiError(res, err, "Gagal memuat profil pengguna.");
  }
};

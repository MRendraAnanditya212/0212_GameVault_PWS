const jwt = require("jsonwebtoken");

const JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || "gamevault_super_secret_access_key_2026";

/**
 * Memverifikasi JWT Bearer Access Token pada header Authorization.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Access token diperlukan.",
    });
  }

  jwt.verify(token, JWT_ACCESS_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({
        status: "error",
        message: "Access token tidak valid atau kedaluwarsa.",
      });
    }
    req.user = decoded;
    next();
  });
}

/**
 * Membatasi akses endpoint hanya untuk role tertentu (mis. ADMIN).
 */
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        status: "error",
        message: `Akses ditolak. Endpoint ini memerlukan peran ${role}.`,
      });
    }
    next();
  };
}

module.exports = { authenticateToken, requireRole };

const express = require("express");
const authController = require("../controller/authController");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authenticateToken, authController.logout);
router.get("/me", authenticateToken, authController.me);

module.exports = router;

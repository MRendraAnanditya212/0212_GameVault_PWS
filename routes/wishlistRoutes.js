const express = require("express");
const wishlistController = require("../controller/wishlistController");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticateToken, wishlistController.getAll);
router.post("/", authenticateToken, wishlistController.create);
router.put("/:id", authenticateToken, wishlistController.update);
router.delete("/:id", authenticateToken, wishlistController.remove);

module.exports = router;

const express = require("express");
const reviewController = require("../controller/reviewController");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticateToken, reviewController.getAll);
router.post("/", authenticateToken, reviewController.create);
router.put("/:id", authenticateToken, reviewController.update);
router.delete("/:id", authenticateToken, reviewController.remove);

module.exports = router;

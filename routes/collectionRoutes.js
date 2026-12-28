const express = require("express");
const collectionController = require("../controller/collectionController");
const { authenticateToken, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticateToken, collectionController.getAll);
router.get("/:id", authenticateToken, collectionController.getById);
router.post("/", authenticateToken, requireRole("ADMIN"), collectionController.create);
router.put("/:id", authenticateToken, requireRole("ADMIN"), collectionController.update);
router.delete("/:id", authenticateToken, requireRole("ADMIN"), collectionController.remove);
router.post("/:id/games", authenticateToken, requireRole("ADMIN"), collectionController.addGame);
router.delete(
  "/:id/games/:entryId",
  authenticateToken,
  requireRole("ADMIN"),
  collectionController.removeGame
);

module.exports = router;

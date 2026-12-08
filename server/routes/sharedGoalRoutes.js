const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createSharedGoal,
  getMySharedGoals,
  updateSharedGoal,
  deleteSharedGoal,
} = require("../controllers/sharedGoalController");

router.post("/create", authMiddleware, createSharedGoal);
router.get("/my", authMiddleware, getMySharedGoals);
router.put("/update/:id", authMiddleware, updateSharedGoal);
router.delete("/:id", authMiddleware, deleteSharedGoal);

module.exports = router;

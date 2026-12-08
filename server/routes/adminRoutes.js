const express = require("express");
const router = express.Router();

const Goal = require("../models/Goal");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;
const { createAuditLog } = require("../utils/createAuditLog");
const { createNotification } = require("../utils/createNotification");

// Unlock Goal (Admin only)
router.put(
  "/unlock/:id",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }

      goal.locked = false;
      goal.approved = false;
      goal.submitted = false;
      await goal.save();

      await createAuditLog({
        action: "GOAL_UNLOCKED",
        user: req.user.email,
        role: req.user.role,
        goalId: goal._id,
        message: `Goal unlocked by Admin: ${goal.goalTitle}`,
      });

      for (const empId of goal.employeeIds) {
        await createNotification({
          userId: empId,
          title: "Goal Unlocked",
          message: `${goal.goalTitle} has been unlocked by an Admin.`,
        });
      }

      res.json({
        message: "Goal Unlocked Successfully",
        goal,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;

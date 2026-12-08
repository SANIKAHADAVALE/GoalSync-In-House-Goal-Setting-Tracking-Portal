const express = require("express");
const router = express.Router();

const Goal = require("../models/Goal");
const Escalation = require("../models/Escalation");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;
const { createAuditLog } = require("../utils/createAuditLog");
const { createNotification } = require("../utils/createNotification");

// RUN ESCALATIONS (ADMIN ONLY)
router.post(
  "/run",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const unapprovedGoals = await Goal.find({ approved: false });
      const now = new Date();
      let count = 0;

      for (const goal of unapprovedGoals) {
        const existing = await Escalation.findOne({
          goalId: goal._id,
          status: "Open",
        });

        if (existing) continue;

        const isOverdue = goal.dueDate && new Date(goal.dueDate) < now;
        const level = isOverdue
          ? "High"
          : goal.submitted
          ? "Medium"
          : "Low";
        const reason = isOverdue
          ? `Overdue unapproved goal (${goal.goalTitle})`
          : goal.submitted
          ? `Submitted goal pending manager approval (${goal.goalTitle})`
          : `Draft goal not yet submitted (${goal.goalTitle})`;

        await Escalation.create({
          userId: goal.employeeIds[0],
          goalId: goal._id,
          reason,
          level,
          status: "Open",
        });

        if (goal.employeeIds[0]) {
          await createNotification({
            userId: goal.employeeIds[0],
            title: `Escalation (${level})`,
            message: reason,
          });
        }

        count++;
      }

      await createAuditLog({
        action: "ESCALATION_RUN",
        user: req.user.email,
        role: req.user.role,
        message: `Escalation scan completed: ${count} new escalations created`,
      });

      res.json({
        message: `${count} new escalation(s) created`,
        count,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// GET ALL ESCALATIONS (ADMIN / MANAGER)
router.get(
  "/",
  authMiddleware,
  authorizeRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const data = await Escalation.find()
        .populate("userId", "name email role department")
        .populate("goalId", "goalTitle quarter dueDate status approved")
        .sort({ createdAt: -1 });

      res.json(data);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// RESOLVE ESCALATION (ADMIN / MANAGER)
router.put(
  "/resolve/:id",
  authMiddleware,
  authorizeRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const escalation = await Escalation.findById(req.params.id);
      if (!escalation) {
        return res.status(404).json({ message: "Escalation not found" });
      }

      escalation.status = "Resolved";
      escalation.resolvedAt = new Date();
      escalation.resolvedBy = req.user.id;
      await escalation.save();

      res.json({
        message: "Escalation marked as resolved",
        escalation,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;

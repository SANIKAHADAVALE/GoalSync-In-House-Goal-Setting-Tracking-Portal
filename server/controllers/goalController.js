const Goal = require("../models/Goal");
const { createAuditLog } = require("../utils/createAuditLog");

const updateGoal = async (req, res) => {
  try {
    const { goalId, achievement, status } = req.body;
    const goal = await Goal.findById(goalId);
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }
    if (achievement !== undefined) goal.achievement = achievement;
    if (status) goal.status = status;
    await goal.save();

    await createAuditLog({
      action: "GOAL_UPDATED",
      user: req.user.email,
      role: req.user.role,
      goalId,
      message: "Goal updated",
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { updateGoal };

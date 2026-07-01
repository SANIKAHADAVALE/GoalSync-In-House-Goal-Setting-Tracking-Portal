import Goal from "../models/Goal.js";
import { createAuditLog } from "../utils/createAuditLog.js";

/*
=========================================
UPDATE GOAL
=========================================
*/

export const updateGoal = async (req, res) => {
  try {
    const { goalId, achievement, status } = req.body;

    const goal = await Goal.findById(goalId);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    if (goal.locked) {
      return res.status(400).json({
        message: "Goal is locked after approval",
      });
    }

    if (achievement !== undefined) {
      goal.achievement = achievement;
    }

    if (status) {
      goal.status = status;
    }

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
    res.status(500).json({
      message: error.message,
    });
  }
};

/*
=========================================
APPROVE GOAL
=========================================
*/

export const approveGoal = async (req, res) => {
  try {
    const { goalId } = req.body;

    const goal = await Goal.findById(goalId);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    goal.approved = true;
    goal.locked = true;

    await goal.save();

    await createAuditLog({
      action: "GOAL_APPROVED",
      user: req.user.email,
      role: "MANAGER",
      goalId,
      message: "Goal approved and locked",
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/*
=========================================
REJECT GOAL
=========================================
*/

export const rejectGoal = async (req, res) => {
  try {
    const { goalId, reason } = req.body;

    const goal = await Goal.findById(goalId);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    goal.approved = false;
    goal.locked = false;

    if (reason) {
      goal.managerComment = reason;
    }

    await goal.save();

    await createAuditLog({
      action: "GOAL_REJECTED",
      user: req.user.email,
      role: "MANAGER",
      goalId,
      message: reason || "Goal rejected",
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/*
=========================================
ADD COMMENT
=========================================
*/

export const addComment = async (req, res) => {
  try {
    const { goalId, comment } = req.body;

    const goal = await Goal.findById(goalId);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    goal.managerComment = comment;

    await goal.save();

    await createAuditLog({
      action: "COMMENT_ADDED",
      user: req.user.email,
      role: req.user.role,
      goalId,
      message: comment,
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/*
=========================================
QUARTERLY CHECK-IN
=========================================
*/

export const addCheckIn = async (req, res) => {
  try {
    const {
      goalId,
      quarter,
      progress,
      comment,
    } = req.body;

    const goal = await Goal.findById(goalId);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found",
      });
    }

    goal.checkIns.push({
      quarter,
      progress,
      comment,
    });

    await goal.save();

    await createAuditLog({
      action: "CHECKIN_ADDED",
      user: req.user.email,
      role: req.user.role,
      goalId,
      message: `${quarter} check-in added`,
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
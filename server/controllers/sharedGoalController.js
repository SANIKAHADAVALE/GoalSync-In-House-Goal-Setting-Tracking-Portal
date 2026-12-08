const SharedGoal = require("../models/SharedGoal");
const { createNotification } = require("../utils/createNotification");

const createSharedGoal = async (req, res) => {
  try {
    const {
      employees,
      goalTitle,
      description,
      thrustArea,
      uomType,
      target,
      weightage,
    } = req.body;

    if (!goalTitle || !thrustArea || !uomType || !target) {
      return res.status(400).json({
        message: "Title, thrust area, UOM type, and target are required.",
      });
    }

    const participantIds = [
      ...new Set([
        req.user.id,
        ...(Array.isArray(employees) ? employees.map(String) : []),
      ]),
    ];

    const goal = await SharedGoal.create({
      primaryOwner: req.user.id,
      employees: participantIds,
      goalTitle: goalTitle.trim(),
      description: description?.trim() || "",
      thrustArea: thrustArea.trim(),
      uomType,
      target: String(target).trim(),
      weightage: Number(weightage) || 10,
      locked: false,
    });

    await Promise.all(
      participantIds.map((empId) =>
        createNotification({
          userId: empId,
          title: "Shared Goal Assigned",
          message: `You were added to shared goal: ${goal.goalTitle}`,
        })
      )
    );

    const populated = await SharedGoal.findById(goal._id)
      .populate("primaryOwner", "name email role")
      .populate("employees", "name email role");

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMySharedGoals = async (req, res) => {
  try {
    const query =
      req.user.role === "Admin" || req.user.role === "Manager"
        ? {}
        : {
            $or: [{ primaryOwner: req.user.id }, { employees: req.user.id }],
          };

    const goals = await SharedGoal.find(query)
      .populate("primaryOwner", "name email role")
      .populate("employees", "name email role")
      .sort({ createdAt: -1 });

    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSharedGoal = async (req, res) => {
  try {
    const goal = await SharedGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Shared goal not found" });
    }

    const isParticipant =
      goal.primaryOwner.toString() === req.user.id ||
      goal.employees.some((e) => e.toString() === req.user.id);

    if (
      !isParticipant &&
      req.user.role !== "Admin" &&
      req.user.role !== "Manager"
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (req.body.achievement !== undefined) {
      goal.achievement = String(req.body.achievement).trim();
    }
    if (req.body.status) {
      goal.status = req.body.status;
    }

    await goal.save();

    const populated = await SharedGoal.findById(goal._id)
      .populate("primaryOwner", "name email role")
      .populate("employees", "name email role");

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSharedGoal = async (req, res) => {
  try {
    const goal = await SharedGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Shared goal not found" });
    }

    if (
      goal.primaryOwner.toString() !== req.user.id &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({
        message: "Only the primary owner or Admin can delete this shared goal.",
      });
    }

    await SharedGoal.findByIdAndDelete(goal._id);
    res.json({ message: "Shared goal deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSharedGoal,
  getMySharedGoals,
  updateSharedGoal,
  deleteSharedGoal,
};

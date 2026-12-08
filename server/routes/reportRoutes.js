const express = require("express");
const router = express.Router();

const Goal = require("../models/Goal");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;
const { Parser } = require("json2csv");

const getScopedGoals = async (reqUser) => {
  if (reqUser.role === "Admin") {
    return Goal.find().populate("employeeIds", "name email department");
  }
  if (reqUser.role === "Manager") {
    const teamMembers = await User.find({
      role: "Employee",
      $or: [{ managerId: reqUser.id }, { managerId: null }],
    }).select("_id");
    const teamIds = teamMembers.map((m) => m._id);
    return Goal.find({ employeeIds: { $in: teamIds } }).populate(
      "employeeIds",
      "name email department"
    );
  }
  return Goal.find({ employeeIds: reqUser.id }).populate(
    "employeeIds",
    "name email department"
  );
};

// ACHIEVEMENT CSV EXPORT
router.get(
  "/achievement",
  authMiddleware,
  authorizeRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const goals = await getScopedGoals(req.user);
      const rows = [];

      goals.forEach((goal) => {
        goal.employeeIds.forEach((emp) => {
          rows.push({
            Employee: emp.name,
            Email: emp.email,
            Department: emp.department || "General",
            Goal: goal.goalTitle,
            ThrustArea: goal.thrustArea,
            Target: goal.target,
            Achievement: goal.achievement,
            Status: goal.status,
            Weightage: goal.weightage,
            Quarter: goal.quarter,
            Priority: goal.priority,
            Approved: goal.approved ? "Yes" : "No",
          });
        });
      });

      const fields = [
        "Employee",
        "Email",
        "Department",
        "Goal",
        "ThrustArea",
        "Target",
        "Achievement",
        "Status",
        "Weightage",
        "Quarter",
        "Priority",
        "Approved",
      ];
      const parser = new Parser({ fields });
      const csv = parser.parse(rows);

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="AchievementReport.csv"'
      );
      res.status(200).end(csv);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// CHECK-IN COMPLETION DASHBOARD
router.get(
  "/completion",
  authMiddleware,
  authorizeRoles("Admin", "Manager", "Employee"),
  async (req, res) => {
    try {
      const goals = await getScopedGoals(req.user);
      const dashboard = [];

      goals.forEach((goal) => {
        goal.employeeIds.forEach((emp) => {
          if (
            req.user.role === "Employee" &&
            emp._id.toString() !== req.user.id
          ) {
            return;
          }
          dashboard.push({
            goalId: goal._id,
            employee: emp.name,
            email: emp.email,
            department: emp.department || "General",
            goal: goal.goalTitle,
            quarter: goal.quarter,
            status: goal.status,
            checkInCount: goal.checkIns ? goal.checkIns.length : 0,
            completed:
              goal.status === "Completed" ||
              (goal.checkIns && goal.checkIns.length > 0)
                ? "Completed"
                : "Pending",
          });
        });
      });

      res.json(dashboard);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// ANALYTICS DASHBOARD
router.get("/analytics", authMiddleware, async (req, res) => {
  try {
    const goals = await getScopedGoals(req.user);

    const analytics = {
      totalGoals: goals.length,
      approvedGoals: goals.filter((g) => g.approved).length,
      pendingGoals: goals.filter((g) => !g.approved).length,
      submittedGoals: goals.filter((g) => g.submitted).length,
      completedGoals: goals.filter((g) => g.status === "Completed").length,
      onTrackGoals: goals.filter((g) => g.status === "On Track").length,
      notStartedGoals: goals.filter((g) => g.status === "Not Started").length,
      q1: goals.filter((g) => g.quarter === "Q1").length,
      q2: goals.filter((g) => g.quarter === "Q2").length,
      q3: goals.filter((g) => g.quarter === "Q3").length,
      q4: goals.filter((g) => g.quarter === "Q4").length,
      highPriority: goals.filter((g) => g.priority === "High").length,
      mediumPriority: goals.filter((g) => g.priority === "Medium").length,
      lowPriority: goals.filter((g) => g.priority === "Low").length,
    };

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

const express = require("express");
const upload = require("../middleware/upload");
const Cycle = require("../models/Cycle");
const Goal = require("../models/Goal");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;
const { createAuditLog } = require("../utils/createAuditLog");
const { createNotification } = require("../utils/createNotification");

const router = express.Router();

const isGoalParticipant = (goal, userId) => {
  return goal.employeeIds.some((id) => id.toString() === userId.toString());
};

const canManageGoal = async (goal, reqUser) => {
  if (reqUser.role === "Admin") return true;
  if (reqUser.role === "Manager") {
    const employees = await User.find({ _id: { $in: goal.employeeIds } }).select(
      "managerId"
    );
    return employees.some(
      (emp) => !emp.managerId || emp.managerId.toString() === reqUser.id
    );
  }
  return isGoalParticipant(goal, reqUser.id);
};

const notifyGoalOwners = async (goal, title, message) => {
  await Promise.all(
    goal.employeeIds.map((employeeId) =>
      createNotification({
        userId: employeeId,
        title,
        message,
      })
    )
  );
};

// CREATE GOAL
router.post("/create", authMiddleware, async (req, res) => {
  try {
    let employeeIds = [req.user.id];
    if (
      (req.user.role === "Manager" || req.user.role === "Admin") &&
      Array.isArray(req.body.employeeIds) &&
      req.body.employeeIds.length > 0
    ) {
      employeeIds = [...new Set(req.body.employeeIds.map(String))];
    }

    const {
      thrustArea,
      goalTitle,
      description,
      uomType,
      target,
      weightage,
      priority,
      dueDate,
      quarter,
    } = req.body;

    if (
      !thrustArea ||
      !goalTitle ||
      !description ||
      !uomType ||
      target === undefined ||
      target === "" ||
      !weightage ||
      !priority ||
      !dueDate
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    if (goalTitle.trim().length < 5) {
      return res.status(400).json({
        message: "Goal title should contain at least 5 characters.",
      });
    }

    if (description.trim().length < 10) {
      return res.status(400).json({
        message: "Description should contain at least 10 characters.",
      });
    }

    const numericWeightage = Number(weightage);
    if (Number.isNaN(numericWeightage) || numericWeightage < 1 || numericWeightage > 100) {
      return res.status(400).json({
        message: "Weightage must be between 1 and 100.",
      });
    }

    // Check Goal Setting Cycle for Employees
    if (req.user.role === "Employee") {
      const cycle = await Cycle.findOne({
        cycleName: "Goal Setting",
        isOpen: true,
      });

      if (!cycle) {
        return res.status(400).json({
          message:
            "Goal Setting Cycle is currently closed. Contact your Administrator.",
        });
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(dueDate);
    if (Number.isNaN(selectedDate.getTime()) || selectedDate < today) {
      return res.status(400).json({
        message: "Due date must be today or a future date.",
      });
    }

    // Validate per-employee constraints (max 8 goals, unique title, total weightage <= 100)
    for (const empId of employeeIds) {
      const empGoals = await Goal.find({ employeeIds: empId });

      if (empGoals.length >= 8) {
        return res.status(400).json({
          message: "Maximum 8 goals allowed per employee.",
        });
      }

      const duplicate = empGoals.find(
        (g) => g.goalTitle.trim().toLowerCase() === goalTitle.trim().toLowerCase()
      );
      if (duplicate) {
        return res.status(400).json({
          message: `Goal title "${goalTitle.trim()}" already exists for an assigned employee.`,
        });
      }

      const totalWeight =
        empGoals.reduce((sum, g) => sum + Number(g.weightage || 0), 0) +
        numericWeightage;

      if (totalWeight > 100) {
        return res.status(400).json({
          message: `Total weightage (${totalWeight}%) cannot exceed 100% for an employee.`,
        });
      }
    }

    const goal = await Goal.create({
      employeeIds,
      createdBy: req.user.id,
      thrustArea: thrustArea.trim(),
      goalTitle: goalTitle.trim(),
      description: description.trim(),
      uomType,
      target: String(target).trim(),
      weightage: numericWeightage,
      priority,
      dueDate: selectedDate,
      quarter: quarter || "Q1",
    });

    await createAuditLog({
      action: "GOAL_CREATED",
      user: req.user.email,
      role: req.user.role,
      goalId: goal._id,
      message: `Created Goal: ${goal.goalTitle}`,
    });

    await notifyGoalOwners(
      goal,
      "Goal Created",
      `${goal.goalTitle} has been created.`
    );

    const populatedGoal = await Goal.findById(goal._id).populate(
      "employeeIds",
      "name email role department"
    );

    res.status(201).json(populatedGoal);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET MY GOALS
router.get("/my-goals", authMiddleware, async (req, res) => {
  try {
    const goals = await Goal.find({
      employeeIds: req.user.id,
    })
      .populate("employeeIds", "name email role department")
      .sort({ createdAt: -1 });

    res.json(goals);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET ALL GOALS (MANAGER / ADMIN)
router.get(
  "/all",
  authMiddleware,
  authorizeRoles("Manager", "Admin"),
  async (req, res) => {
    try {
      let query = {};

      if (req.user.role === "Manager") {
        const teamMembers = await User.find({
          role: "Employee",
          $or: [{ managerId: req.user.id }, { managerId: null }],
        }).select("_id");
        const teamIds = teamMembers.map((m) => m._id);
        query = { employeeIds: { $in: teamIds } };
      }

      const goals = await Goal.find(query)
        .populate("employeeIds", "name email role department managerId")
        .sort({ createdAt: -1 });

      res.json(goals);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// EDIT GOAL DEFINITION (Before Approval / Lock)
router.put("/edit/:id", authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const allowed = await canManageGoal(goal, req.user);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied for this goal." });
    }

    if (goal.locked || goal.approved) {
      return res.status(400).json({
        message: "Approved/locked goals cannot be edited until unlocked by Admin.",
      });
    }

    const {
      thrustArea,
      goalTitle,
      description,
      uomType,
      target,
      weightage,
      priority,
      dueDate,
      quarter,
    } = req.body;

    if (goalTitle !== undefined) {
      if (goalTitle.trim().length < 5) {
        return res.status(400).json({
          message: "Goal title should contain at least 5 characters.",
        });
      }
      goal.goalTitle = goalTitle.trim();
    }

    if (description !== undefined) {
      if (description.trim().length < 10) {
        return res.status(400).json({
          message: "Description should contain at least 10 characters.",
        });
      }
      goal.description = description.trim();
    }

    if (thrustArea !== undefined) goal.thrustArea = thrustArea.trim();
    if (uomType !== undefined) goal.uomType = uomType;
    if (target !== undefined) goal.target = String(target).trim();
    if (priority !== undefined) goal.priority = priority;
    if (quarter !== undefined) goal.quarter = quarter;

    if (dueDate !== undefined) {
      const selectedDate = new Date(dueDate);
      if (Number.isNaN(selectedDate.getTime())) {
        return res.status(400).json({ message: "Invalid due date." });
      }
      goal.dueDate = selectedDate;
    }

    if (weightage !== undefined) {
      const numericWeight = Number(weightage);
      if (Number.isNaN(numericWeight) || numericWeight < 1 || numericWeight > 100) {
        return res
          .status(400)
          .json({ message: "Weightage must be between 1 and 100." });
      }

      for (const empId of goal.employeeIds) {
        const otherGoals = await Goal.find({
          employeeIds: empId,
          _id: { $ne: goal._id },
        });
        const totalWeight =
          otherGoals.reduce((sum, g) => sum + Number(g.weightage || 0), 0) +
          numericWeight;
        if (totalWeight > 100) {
          return res.status(400).json({
            message: `Total weightage (${totalWeight}%) cannot exceed 100%.`,
          });
        }
      }
      goal.weightage = numericWeight;
    }

    goal.rejected = false;
    await goal.save();

    await createAuditLog({
      action: "GOAL_UPDATED",
      user: req.user.email,
      role: req.user.role,
      goalId: goal._id,
      message: `Updated Goal Definition: ${goal.goalTitle}`,
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE GOAL (Before Approval / Lock)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const isOwner = isGoalParticipant(goal, req.user.id);
    if (req.user.role !== "Admin" && !isOwner) {
      return res.status(403).json({
        message: "Only the assigned employee or an Admin can delete this goal.",
      });
    }

    if (goal.locked || goal.approved) {
      return res.status(400).json({
        message: "Approved/locked goals cannot be deleted.",
      });
    }

    await Goal.findByIdAndDelete(goal._id);

    await createAuditLog({
      action: "GOAL_DELETED",
      user: req.user.email,
      role: req.user.role,
      goalId: goal._id,
      message: `Deleted Goal: ${goal.goalTitle}`,
    });

    res.json({ message: "Goal deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// SUBMIT GOAL FOR APPROVAL
router.put("/submit/:id", authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const allowed = await canManageGoal(goal, req.user);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied for this goal." });
    }

    if (goal.submitted) {
      return res.status(400).json({ message: "Goal is already submitted." });
    }

    goal.submitted = true;
    goal.rejected = false;
    goal.submittedAt = new Date();
    await goal.save();

    await createAuditLog({
      action: "GOAL_SUBMITTED",
      user: req.user.email,
      role: req.user.role,
      goalId: goal._id,
      message: `Goal submitted for approval: ${goal.goalTitle}`,
    });

    // Notify managers
    const owners = await User.find({ _id: { $in: goal.employeeIds } });
    const managerIds = [
      ...new Set(owners.map((u) => u.managerId?.toString()).filter(Boolean)),
    ];
    for (const mId of managerIds) {
      await createNotification({
        userId: mId,
        title: "Goal Pending Approval",
        message: `${req.user.name} submitted "${goal.goalTitle}" for review.`,
      });
    }

    res.json({
      message: "Goal submitted for approval",
      goal,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE ACHIEVEMENT & STATUS (Progress Tracking)
router.put("/update/:id", authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const allowed = await canManageGoal(goal, req.user);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied for this goal." });
    }

    const { achievement, status } = req.body;
    const validStatuses = ["Not Started", "On Track", "Completed"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    if (achievement !== undefined) {
      goal.achievement = String(achievement).trim();
    }
    if (status) {
      goal.status = status;
    }

    await goal.save();

    await createAuditLog({
      action: "GOAL_UPDATED",
      user: req.user.email,
      role: req.user.role,
      goalId: goal._id,
      message: `Updated achievement (${goal.achievement}) and status (${goal.status})`,
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// MANAGER COMMENT
router.put(
  "/comment/:id",
  authMiddleware,
  authorizeRoles("Manager", "Admin"),
  async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }

      if (!req.body.managerComment || !req.body.managerComment.trim()) {
        return res.status(400).json({ message: "Comment cannot be empty." });
      }

      goal.managerComment = req.body.managerComment.trim();
      await goal.save();

      await createAuditLog({
        action: "COMMENT_ADDED",
        user: req.user.email,
        role: req.user.role,
        goalId: goal._id,
        message: `Manager comment added on ${goal.goalTitle}`,
      });

      await notifyGoalOwners(
        goal,
        "Manager Comment",
        `${goal.goalTitle}: ${goal.managerComment}`
      );

      res.json(goal);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// APPROVE GOAL (MANAGER / ADMIN)
router.put(
  "/approve/:id",
  authMiddleware,
  authorizeRoles("Manager", "Admin"),
  async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }

      if (!goal.submitted) {
        return res.status(400).json({
          message: "Employee has not submitted this goal yet.",
        });
      }

      goal.approved = true;
      goal.rejected = false;
      goal.locked = true;
      goal.approvedAt = new Date();
      goal.approvedBy = req.user.id;
      if (req.body.managerComment) {
        goal.managerComment = req.body.managerComment.trim();
      }
      await goal.save();

      await createAuditLog({
        action: "GOAL_APPROVED",
        user: req.user.email,
        role: req.user.role,
        goalId: goal._id,
        message: `Approved goal: ${goal.goalTitle}`,
      });

      await notifyGoalOwners(
        goal,
        "Goal Approved",
        `${goal.goalTitle} has been approved by ${req.user.name}.`
      );

      res.json({
        message: "Goal Approved Successfully",
        goal,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// MANAGER EDIT GOAL BEFORE APPROVAL
router.put(
  "/manager-edit/:id",
  authMiddleware,
  authorizeRoles("Manager", "Admin"),
  async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }

      if (goal.approved) {
        return res.status(400).json({
          message: "Approved goal cannot be edited until unlocked.",
        });
      }

      if (req.body.target !== undefined && String(req.body.target).trim() !== "") {
        goal.target = String(req.body.target).trim();
      }

      if (req.body.weightage !== undefined) {
        const numericWeight = Number(req.body.weightage);
        if (Number.isNaN(numericWeight) || numericWeight < 1 || numericWeight > 100) {
          return res
            .status(400)
            .json({ message: "Weightage must be between 1 and 100." });
        }
        goal.weightage = numericWeight;
      }

      if (req.body.priority) {
        goal.priority = req.body.priority;
      }

      await goal.save();

      await createAuditLog({
        action: "MANAGER_EDIT",
        user: req.user.email,
        role: req.user.role,
        goalId: goal._id,
        message: `Manager updated target (${goal.target}) and weightage (${goal.weightage}%)`,
      });

      await notifyGoalOwners(
        goal,
        "Goal Updated by Manager",
        `${goal.goalTitle} target/weightage updated by ${req.user.name}.`
      );

      res.json({
        message: "Goal Updated",
        goal,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// REJECT GOAL (MANAGER / ADMIN)
router.put(
  "/reject/:id",
  authMiddleware,
  authorizeRoles("Manager", "Admin"),
  async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }

      goal.approved = false;
      goal.locked = false;
      goal.submitted = false;
      goal.rejected = true;
      goal.managerComment =
        req.body.managerComment?.trim() || "Revision requested by manager.";

      await goal.save();

      await createAuditLog({
        action: "GOAL_REJECTED",
        user: req.user.email,
        role: req.user.role,
        goalId: goal._id,
        message: `Goal rejected: ${goal.managerComment}`,
      });

      await notifyGoalOwners(
        goal,
        "Goal Needs Revision",
        `${goal.goalTitle} was returned for revision: ${goal.managerComment}`
      );

      res.json({
        message: "Goal returned for revision",
        goal,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// ADD QUARTERLY CHECK-IN
router.put("/checkin/:id", authMiddleware, async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const allowed = await canManageGoal(goal, req.user);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied for this goal." });
    }

    const { quarter, progress, comment } = req.body;
    const validQuarters = ["Q1", "Q2", "Q3", "Q4"];
    if (!validQuarters.includes(quarter)) {
      return res
        .status(400)
        .json({ message: "Quarter must be Q1, Q2, Q3, or Q4." });
    }

    const numProgress = Number(progress);
    if (Number.isNaN(numProgress) || numProgress < 0 || numProgress > 100) {
      return res
        .status(400)
        .json({ message: "Progress must be between 0 and 100." });
    }

    goal.checkIns.push({
      quarter,
      progress: numProgress,
      comment: comment?.trim() || "",
      updatedBy: req.user.id,
    });

    if (numProgress === 100) {
      goal.status = "Completed";
    } else if (numProgress > 0 && goal.status === "Not Started") {
      goal.status = "On Track";
    }

    await goal.save();

    await createAuditLog({
      action: "CHECK_IN",
      user: req.user.email,
      role: req.user.role,
      goalId: goal._id,
      message: `${quarter} Check-In Added (${numProgress}%)`,
    });

    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADMIN UNLOCK GOAL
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

      await notifyGoalOwners(
        goal,
        "Goal Unlocked",
        `${goal.goalTitle} was unlocked by Admin for editing.`
      );

      res.json({
        message: "Goal unlocked successfully",
        goal,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// UPLOAD GOAL EVIDENCE
router.put(
  "/upload/:id",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found" });
      }

      const allowed = await canManageGoal(goal, req.user);
      if (!allowed) {
        return res.status(403).json({ message: "Access denied for this goal." });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Please select a file to upload." });
      }

      const relativePath = `uploads/${req.file.filename}`;
      goal.evidence = relativePath;
      goal.evidenceName = req.file.originalname;
      goal.attachments.push({
        fileName: req.file.originalname,
        filePath: relativePath,
      });

      await goal.save();

      await createAuditLog({
        action: "EVIDENCE_UPLOADED",
        user: req.user.email,
        role: req.user.role,
        goalId: goal._id,
        message: `Evidence uploaded: ${req.file.originalname}`,
      });

      res.json({
        message: "Evidence Uploaded",
        goal,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;

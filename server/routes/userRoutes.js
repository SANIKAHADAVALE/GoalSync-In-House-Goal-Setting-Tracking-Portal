const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;
const { createAuditLog } = require("../utils/createAuditLog");

// GET EMPLOYEES (Manager & Admin, plus any authenticated user for Shared Goals collaboration)
router.get("/employees", authMiddleware, async (req, res) => {
  try {
    let query = { role: "Employee", isActive: { $ne: false } };

    if (req.user.role === "Manager") {
      query = {
        role: "Employee",
        isActive: { $ne: false },
        $or: [{ managerId: req.user.id }, { managerId: null }],
      };
    }

    const employees = await User.find(query)
      .select("name email role department managerId")
      .sort({ name: 1 });

    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL MANAGERS (Admin)
router.get(
  "/managers",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const managers = await User.find({
        role: { $in: ["Manager", "Admin"] },
        isActive: { $ne: false },
      }).select("name email role department");
      res.json(managers);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// GET ALL USERS (Admin Only)
router.get("/", authMiddleware, authorizeRoles("Admin"), async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("managerId", "name email")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE USER (Admin Only)
router.post("/", authMiddleware, authorizeRoles("Admin"), async (req, res) => {
  try {
    const { name, email, password, role, department, managerId } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "Email already in use." });
    }

    const validRoles = ["Employee", "Manager", "Admin"];
    const targetRole = validRoles.includes(role) ? role : "Employee";

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: targetRole,
      department: department?.trim() || "General",
      managerId: managerId || null,
    });

    await createAuditLog({
      action: "USER_UPDATED",
      user: req.user.email,
      role: req.user.role,
      message: `Admin created user ${created.email} (${created.role})`,
    });

    const sanitized = await User.findById(created._id)
      .select("-password")
      .populate("managerId", "name email");

    res.status(201).json(sanitized);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE USER ROLE / MANAGER / STATUS (Admin Only)
router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { name, role, department, managerId, isActive } = req.body;
      const validRoles = ["Employee", "Manager", "Admin"];

      if (name !== undefined) user.name = name.trim();
      if (role !== undefined && validRoles.includes(role)) user.role = role;
      if (department !== undefined) user.department = department.trim();
      if (managerId !== undefined) user.managerId = managerId || null;
      if (isActive !== undefined) {
        if (user._id.toString() === req.user.id && isActive === false) {
          return res
            .status(400)
            .json({ message: "You cannot deactivate your own account." });
        }
        user.isActive = isActive;
      }

      await user.save();

      await createAuditLog({
        action: "USER_UPDATED",
        user: req.user.email,
        role: req.user.role,
        message: `Admin updated user ${user.email} -> role: ${user.role}`,
      });

      const updated = await User.findById(user._id)
        .select("-password")
        .populate("managerId", "name email");

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// DELETE USER (Admin Only)
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      if (req.params.id === req.user.id) {
        return res
          .status(400)
          .json({ message: "You cannot delete your own account." });
      }

      const deleted = await User.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }

      await createAuditLog({
        action: "USER_UPDATED",
        user: req.user.email,
        role: req.user.role,
        message: `Admin deleted user ${deleted.email}`,
      });

      res.json({ message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;

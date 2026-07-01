const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");


// GET ALL EMPLOYEES (FOR MANAGER)
router.get("/employees", authMiddleware, async (req, res) => {
  try {

    // Only managers/admin should access this
    if (req.user.role !== "Manager" && req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const employees = await User.find(
      { role: "Employee" },
      "name email"
    );

    res.json(employees);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
const express = require("express");
const router = express.Router();

const Cycle = require("../models/Cycle");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;
const { createAuditLog } = require("../utils/createAuditLog");

const VALID_CYCLES = ["Goal Setting", "Q1", "Q2", "Q3", "Q4"];

// GET ALL CYCLES
router.get("/", authMiddleware, async (req, res) => {
  try {
    const cycles = await Cycle.find();
    const ordered = VALID_CYCLES.map((name) => {
      const found = cycles.find((c) => c.cycleName === name);
      return found || { cycleName: name, isOpen: false };
    });
    res.json(ordered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CURRENT OPEN CYCLE
router.get("/current", async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isOpen: true });
    res.json(cycle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// OPEN CYCLE (ADMIN ONLY)
router.put(
  "/open/:cycle",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const cycleName = req.params.cycle;
      if (!VALID_CYCLES.includes(cycleName)) {
        return res.status(400).json({
          message: `Invalid cycle. Must be one of: ${VALID_CYCLES.join(", ")}`,
        });
      }

      await Cycle.updateMany({}, { isOpen: false });

      let cycle = await Cycle.findOne({ cycleName });
      if (!cycle) {
        cycle = await Cycle.create({ cycleName, isOpen: true });
      } else {
        cycle.isOpen = true;
        await cycle.save();
      }

      await createAuditLog({
        action: "CYCLE_UPDATED",
        user: req.user.email,
        role: req.user.role,
        message: `Opened cycle: ${cycleName}`,
      });

      res.json({
        message: `${cycleName} cycle opened`,
        cycle,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// CLOSE CYCLE (ADMIN ONLY)
router.put(
  "/close/:cycle",
  authMiddleware,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const cycleName = req.params.cycle;
      const cycle = await Cycle.findOneAndUpdate(
        { cycleName },
        { isOpen: false },
        { new: true }
      );

      await createAuditLog({
        action: "CYCLE_UPDATED",
        user: req.user.email,
        role: req.user.role,
        message: `Closed cycle: ${cycleName}`,
      });

      res.json({
        message: `${cycleName} cycle closed`,
        cycle,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;

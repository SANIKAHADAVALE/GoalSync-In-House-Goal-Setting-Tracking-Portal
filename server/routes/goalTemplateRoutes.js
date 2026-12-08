const express = require("express");
const router = express.Router();

const GoalTemplate = require("../models/GoalTemplate");
const authMiddleware = require("../middleware/authMiddleware");
const { authorizeRoles } = authMiddleware;

router.get("/", authMiddleware, async (req, res) => {
  try {
    const templates = await GoalTemplate.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post(
  "/create",
  authMiddleware,
  authorizeRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const { title, description, thrustArea, uomType, target, weightage, priority } =
        req.body;

      if (!title || !description || !thrustArea || target === undefined || !weightage) {
        return res.status(400).json({
          message: "Please fill all required template fields.",
        });
      }

      const template = await GoalTemplate.create({
        title: title.trim(),
        description: description.trim(),
        thrustArea: thrustArea.trim(),
        uomType: uomType || "Max",
        target: Number(target),
        weightage: Number(weightage),
        priority: priority || "Medium",
      });

      res.status(201).json(template);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const deleted = await GoalTemplate.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json({ message: "Template deleted" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;

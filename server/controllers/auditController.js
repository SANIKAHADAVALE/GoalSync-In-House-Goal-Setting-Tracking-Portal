const AuditLog = require("../models/AuditLog");

const getAllLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("goalId", "goalTitle")
      .sort({ createdAt: -1 })
      .limit(200);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllLogs };

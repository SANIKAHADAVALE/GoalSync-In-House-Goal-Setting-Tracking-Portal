const AuditLog = require("../models/AuditLog");

const createAuditLog = async ({
  action,
  user,
  role,
  goalId,
  message,
}) => {
  try {
    await AuditLog.create({
      action,
      user,
      role,
      goalId,
      message,
    });
  } catch (err) {
    console.error("Audit Log Error:", err.message);
  }
};

module.exports = { createAuditLog };
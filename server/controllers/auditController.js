import AuditLog from "../models/AuditLog.js";

export const getAllLogs = async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 });
  res.json(logs);
};
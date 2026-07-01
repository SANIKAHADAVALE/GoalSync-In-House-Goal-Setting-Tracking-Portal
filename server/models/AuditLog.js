const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "GOAL_CREATED",
        "GOAL_UPDATED",
        "GOAL_APPROVED",
        "GOAL_REJECTED",
        "COMMENT_ADDED",
        "GOALS_VIEWED",
      ],
    },

    user: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["EMPLOYEE", "MANAGER"],
      required: true,
    },

    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
    },

    message: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "GOAL_CREATED",
        "GOAL_UPDATED",
        "GOAL_DELETED",
        "GOAL_SUBMITTED",
        "GOAL_APPROVED",
        "GOAL_REJECTED",
        "GOAL_UNLOCKED",
        "MANAGER_EDIT",
        "COMMENT_ADDED",
        "CHECK_IN",
        "EVIDENCE_UPLOADED",
        "CYCLE_UPDATED",
        "ESCALATION_RUN",
        "USER_UPDATED",
        "GOALS_VIEWED",
      ],
    },
    user: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Employee", "Manager", "Admin"],
      required: true,
    },
    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
    },
    message: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);

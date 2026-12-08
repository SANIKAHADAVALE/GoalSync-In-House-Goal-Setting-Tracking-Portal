const mongoose = require("mongoose");

const checkInSchema = new mongoose.Schema({
  quarter: {
    type: String,
    enum: ["Q1", "Q2", "Q3", "Q4"],
    required: true,
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  comment: {
    type: String,
    default: "",
    trim: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const GoalSchema = new mongoose.Schema(
  {
    employeeIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    thrustArea: {
      type: String,
      required: true,
      trim: true,
    },
    goalTitle: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
    },
    uomType: {
      type: String,
      enum: ["Min", "Max", "Timeline", "Zero"],
      required: true,
    },
    target: {
      type: String,
      required: true,
      trim: true,
    },
    achievement: {
      type: String,
      default: "0",
      trim: true,
    },
    weightage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    status: {
      type: String,
      enum: ["Not Started", "On Track", "Completed"],
      default: "Not Started",
    },
    quarter: {
      type: String,
      enum: ["Q1", "Q2", "Q3", "Q4"],
      default: "Q1",
    },
    dueDate: {
      type: Date,
      required: true,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    managerComment: {
      type: String,
      default: "",
      trim: true,
    },
    approved: {
      type: Boolean,
      default: false,
    },
    rejected: {
      type: Boolean,
      default: false,
    },
    submitted: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
    },
    approvedAt: {
      type: Date,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    locked: {
      type: Boolean,
      default: false,
    },
    evidence: {
      type: String,
      default: "",
    },
    evidenceName: {
      type: String,
      default: "",
    },
    attachments: [
      {
        fileName: String,
        filePath: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    checkIns: [checkInSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Goal", GoalSchema);

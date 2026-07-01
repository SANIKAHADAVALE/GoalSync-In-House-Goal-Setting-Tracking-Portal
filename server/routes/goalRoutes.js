const express = require("express");
const upload =
require("../middleware/upload");
const Cycle=
require("../models/Cycle");
const Goal = require("../models/Goal");

const authMiddleware =
require("../middleware/authMiddleware");

const router = express.Router();

const { createAuditLog } = require("../utils/createAuditLog");

const {
createNotification
} = require("../utils/createNotification");



// CREATE GOAL
router.post("/create", authMiddleware, async (req, res) => {
  try {

    const employeeIds =
  req.body.employeeIds && req.body.employeeIds.length > 0
    ? req.body.employeeIds
    : [req.user.id];

    const {
      
      thrustArea,
      goalTitle,
      description,
      uomType,
      target,
      weightage,
      priority,
      dueDate,
      quarter
    } = req.body;

    // Required Fields
    if (
      !thrustArea ||
      !goalTitle ||
      !description ||
      !uomType ||
      !target ||
      !weightage ||
      !priority ||
      !dueDate
    ) {
      return res.status(400).json({
        message: "Please fill all required fields."
      });
    }

    // Title Validation
    if (goalTitle.trim().length < 5) {
      return res.status(400).json({
        message: "Goal title should contain at least 5 characters."
      });
    }

    // Description Validation
    if (description.trim().length < 10) {
      return res.status(400).json({
        message: "Description should contain at least 10 characters."
      });
    }
    const cycle=
await Cycle.findOne({

cycleName:"Goal Setting",

isOpen:true

});

if(!cycle){

return res.status(400).json({

message:"Goal Setting Cycle is Closed."

});

}

    // Future Date Validation
    const today = new Date();
    today.setHours(0,0,0,0);

    const selectedDate = new Date(dueDate);

    if(selectedDate < today){
      return res.status(400).json({
        message:"Due date cannot be in the past."
      });
    }

    // Max Goals
    const totalGoals = await Goal.countDocuments({
      employeeIds: req.user.id
    });

    if(totalGoals >= 8){
      return res.status(400).json({
        message:"Maximum 8 goals allowed."
      });
    }

    // Duplicate Goal Title
    const duplicateGoal = await Goal.findOne({
      employeeIds: { $in: employeeIds },
      goalTitle
    });

    if(duplicateGoal){
      return res.status(400).json({
        message:"Goal title already exists."
      });
    }

    // Weightage Validation
    const goals = await Goal.find({
      employeeIds: req.user.id
    });

    let totalWeight = Number(weightage);

    goals.forEach(goal=>{
      totalWeight += goal.weightage;
    });

    if(totalWeight > 100){
      return res.status(400).json({
        message:"Total weightage cannot exceed 100."
      });
    }

    // Create Goal
const goal = await Goal.create({
  employeeIds,
  thrustArea,
  goalTitle,
  description,
  uomType,
  target,
  weightage,
  priority,
  dueDate,
  quarter
});
    await createAuditLog({

      action:"GOAL_CREATED",

      user:req.user.email,

      role:req.user.role,

      goalId:goal._id,

      message:`Created Goal : ${goal.goalTitle}`

    });

for (const employee of employeeIds) {

  await createNotification({

    userId: employee,

    title: "Goal Created",

    message: `${goal.goalTitle} created successfully.`

  });

}



    res.status(201).json(goal);

  } catch(error){

    res.status(500).json({

      message:error.message

    });

  }
});

// ===============================
// SUBMIT GOAL
// ===============================

router.put("/submit/:id", authMiddleware, async (req, res) => {

    try {

        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        if (goal.submitted) {
            return res.status(400).json({
                message: "Goal already submitted"
            });
        }

        goal.submitted = true;
        goal.submittedAt = new Date();

        await goal.save();

        await createAuditLog({
            action: "GOAL_SUBMITTED",
            user: req.user.email,
            role: req.user.role,
            goalId: goal._id,
            message: "Goal submitted for approval"
        });

        res.json({
            message: "Goal Submitted Successfully",
            goal
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

// GET MY GOALS
router.get("/my-goals", authMiddleware, async (req, res) => {
  try {

    const goals = await Goal.find({
      employeeIds: req.user.id
    });

    res.json(goals);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
});




// UPDATE ACHIEVEMENT

router.put("/update/:id", authMiddleware, async(req,res)=>{

try{

const goal = await Goal.findById(req.params.id);

if(!goal){

return res.status(404).json({

message:"Goal not found"

});

}

if(goal.locked){

return res.status(400).json({

message:"Goal is locked after approval."

});

}

goal.achievement = req.body.achievement;
goal.status = req.body.status;

await goal.save();

await createAuditLog({

action:"GOAL_UPDATED",

user:req.user.email,

role:req.user.role,

goalId:goal._id,

message:"Achievement Updated"

});

res.json(goal);

}catch(error){

res.status(500).json({

message:error.message

});

}

});



// MANAGER COMMENT

router.put("/comment/:id", authMiddleware, async(req,res)=>{

try{

const goal = await Goal.findById(req.params.id);

if(!goal){

return res.status(404).json({message:"Goal not found"

});

}

goal.managerComment = req.body.managerComment;

await goal.save();

await createAuditLog({

action:"COMMENT_ADDED",

user:req.user.email,
role:req.user.role,
goalId:goal._id,
message:"Manager Comment Added"
});

for (const employee of goal.employeeIds) {
await createNotification({

userId:employee,

title:"Manager Comment",

message:req.body.managerComment

});
}

res.json(goal);
}catch(error){
res.status(500).json({
message:error.message
});
}
});

// APPROVE GOAL

// APPROVE GOAL

router.put("/approve/:id", authMiddleware, async (req, res) => {

  try {

    const goal = await Goal.findById(req.params.id);

    if (!goal) {

      return res.status(404).json({
        message: "Goal not found"
      });

    }
    if (!goal.submitted) {

    return res.status(400).json({

        message: "Employee has not submitted this goal yet."

    });

}

    goal.approved = true;
    goal.locked = true;
    goal.approvedAt = new Date();
    await goal.save();

    await createAuditLog({

      action: "GOAL_APPROVED",

      user: req.user.email,

      role: req.user.role,

      goalId: goal._id,

      message: "Goal Approved"

    });
for (const employee of goal.employeeIds) {

  await createNotification({

    userId: employee,

    title: "Goal Approved",

    message: `${goal.goalTitle} has been approved.`

  });

}

    res.json({

      message: "Goal Approved Successfully",

      goal

    });

  } catch (error) {

    res.status(500).json({

      message: error.message

    });

  }

});

// ======================================
// MANAGER EDIT GOAL BEFORE APPROVAL
// ======================================

router.put("/manager-edit/:id", authMiddleware, async (req, res) => {

    try {

        if(req.user.role !== "Manager" && req.user.role !== "Admin"){

            return res.status(403).json({
                message:"Access Denied"
            });

        }

        const goal = await Goal.findById(req.params.id);

        if(!goal){

            return res.status(404).json({
                message:"Goal not found"
            });

        }

        if(goal.approved){

            return res.status(400).json({
                message:"Approved goal cannot be edited."
            });

        }

        goal.target =
            req.body.target || goal.target;

        goal.weightage =
            req.body.weightage || goal.weightage;

        await goal.save();

        await createAuditLog({

            action:"MANAGER_EDIT",

            user:req.user.email,

            role:req.user.role,

            goalId:goal._id,

            message:"Manager updated Target and Weightage"

        });

        res.json({

            message:"Goal Updated",

            goal

        });

    }

    catch(error){

        res.status(500).json({

            message:error.message

        });

    }

});


// REJECT GOAL

router.put("/reject/:id", authMiddleware, async(req,res)=>{

try{

const goal = await Goal.findById(req.params.id);

goal.approved = false;
goal.locked = false;

goal.managerComment = req.body.managerComment;

await goal.save();

await createAuditLog({

action:"GOAL_REJECTED",

user:req.user.email,

role:req.user.role,

goalId:goal._id,

message:"Goal Rejected"

});

for (const employee of goal.employeeIds) {
await createNotification({

userId: employee,

title:"Goal Rejected",

message:`${goal.goalTitle} has been rejected.`

});
}

res.json(goal);

}catch(error){

res.status(500).json({

message:error.message

});

}

});

// GET ALL GOALS (MANAGER)
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const goals = await Goal.find().populate(
      "employeeIds",
      "name email role"
    );

    await createAuditLog({
      action: "GOALS_VIEWED",
      user: req.user.email,
      role: req.user.role,
      message: "Manager viewed all goals",
    });

    res.json(goals);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// ===========================
// ADD QUARTERLY CHECK-IN
// ===========================

router.put("/checkin/:id", authMiddleware, async (req, res) => {

    try{

        const goal = await Goal.findById(req.params.id);

        if(!goal){

            return res.status(404).json({
                message:"Goal not found"
            });

        }

        goal.checkIns.push({

            quarter:req.body.quarter,

            progress:req.body.progress,

            comment:req.body.comment

        });

        await goal.save();

        await createAuditLog({

            action:"CHECK_IN",

            user:req.user.email,

            role:req.user.role,

            goalId:goal._id,

            message:`${req.body.quarter} Check-In Added`

        });

        res.json(goal);

    }catch(error){

        res.status(500).json({

            message:error.message

        });

    }

});

// ==============================
// ADMIN UNLOCK GOAL
// ==============================

router.put("/unlock/:id", authMiddleware, async (req, res) => {

  try {

    if (req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admin can unlock goals"
      });
    }

    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found"
      });
    }

    goal.locked = false;
    goal.approved = false;

    await goal.save();

    await createAuditLog({

      action: "GOAL_UNLOCKED",

      user: req.user.email,

      role: req.user.role,

      goalId: goal._id,

      message: "Goal unlocked by Admin"

    });

    res.json({

      message: "Goal unlocked successfully",

      goal

    });

  } catch (error) {

    res.status(500).json({

      message: error.message

    });

  }

});

// ==============================
// MANAGER EDIT GOAL
// ==============================

router.put("/manager-edit/:id", authMiddleware, async (req, res) => {

    try {

        if (
            req.user.role !== "Manager" &&
            req.user.role !== "Admin"
        ) {
            return res.status(403).json({
                message: "Only Manager/Admin can edit goals."
            });
        }

        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        if (goal.approved) {
            return res.status(400).json({
                message: "Approved goals cannot be edited."
            });
        }

        goal.target = req.body.target;
        goal.weightage = req.body.weightage;

        await goal.save();

        await createAuditLog({
            action: "GOAL_EDITED_BY_MANAGER",
            user: req.user.email,
            role: req.user.role,
            goalId: goal._id,
            message: "Manager edited target and weightage"
        });

        res.json(goal);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

// =============================
// UPLOAD GOAL EVIDENCE
// =============================

router.put(

"/upload/:id",

authMiddleware,

upload.single("file"),

async(req,res)=>{

try{

const goal=

await Goal.findById(req.params.id);

if(!goal){

return res.status(404).json({

message:"Goal not found"

});

}

goal.evidence=req.file.path;

goal.evidenceName=req.file.originalname;

await goal.save();

await createAuditLog({

action:"EVIDENCE_UPLOADED",

user:req.user.email,

role:req.user.role,

goalId:goal._id,

message:"Evidence Uploaded"

});

res.json({

message:"Evidence Uploaded",

goal

});

}

catch(error){

res.status(500).json({

message:error.message

});

}

});

module.exports = router;
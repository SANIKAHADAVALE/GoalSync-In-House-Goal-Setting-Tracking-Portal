const express = require("express");
const router = express.Router();

const Goal = require("../models/Goal");

const authMiddleware = require("../middleware/authMiddleware");

const { createAuditLog } =
require("../utils/createAuditLog");

// =========================
// Unlock Goal
// =========================

router.put("/unlock/:id",
authMiddleware,
async(req,res)=>{

try{

if(req.user.role !== "Admin"){

return res.status(403).json({

message:"Only Admin can unlock goals."

});

}

const goal =
await Goal.findById(req.params.id);

if(!goal){

return res.status(404).json({

message:"Goal not found"

});

}

goal.locked = false;

goal.approved = false;

await goal.save();

await createAuditLog({

action:"GOAL_UNLOCKED",

user:req.user.email,

role:req.user.role,

goalId:goal._id,

message:"Goal unlocked by Admin"

});

res.json({

message:"Goal Unlocked Successfully",

goal

});

}catch(error){

res.status(500).json({

message:error.message

});

}

});

module.exports = router;
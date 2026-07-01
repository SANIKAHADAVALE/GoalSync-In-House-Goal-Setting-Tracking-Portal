const express = require("express");

const router = express.Router();

const SharedGoal =
require("../models/SharedGoal");

const authMiddleware =
require("../middleware/authMiddleware");

router.post(
"/create",
authMiddleware,
async(req,res)=>{

try{

const goal =
await SharedGoal.create({

primaryOwner:req.user.id,

employees:req.body.employees,

goalTitle:req.body.goalTitle,

description:req.body.description,

thrustArea:req.body.thrustArea,

uomType:req.body.uomType,

target:req.body.target,

weightage:req.body.weightage

});

res.status(201).json(goal);

}catch(error){

res.status(500).json({

message:error.message

});

}

});

router.get(
"/my",
authMiddleware,
async(req,res)=>{

try{

const goals =
await SharedGoal.find({

employees:req.user.id

})
.populate(
"primaryOwner",
"name email"
);

res.json(goals);

}catch(error){

res.status(500).json({

message:error.message

});

}

});

router.put(
"/update/:id",
authMiddleware,
async(req,res)=>{

try{

const goal =
await SharedGoal.findById(
req.params.id
);

goal.achievement =
req.body.achievement;

goal.status =
req.body.status;

await goal.save();

res.json(goal);

}catch(error){

res.status(500).json({

message:error.message

});

}

});

module.exports = router;
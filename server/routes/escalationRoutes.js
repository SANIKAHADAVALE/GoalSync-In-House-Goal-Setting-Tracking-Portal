const express=require("express");

const router=express.Router();

const Goal=require("../models/Goal");

const Escalation=require("../models/Escalation");

const authMiddleware=
require("../middleware/authMiddleware");

router.post(

"/run",

authMiddleware,

async(req,res)=>{

try{

if(req.user.role!=="Admin"){

return res.status(403).json({

message:"Only Admin"

});

}

const goals=

await Goal.find();

let count=0;

for(const goal of goals){

if(!goal.approved){

await Escalation.create({

userId:
goal.employeeIds[0],

goalId:
goal._id,

reason:
"Goal Pending Approval"

});

count++;

}

}

res.json({

message:

`${count} Escalations Created`

});

}catch(error){

res.status(500).json({

message:error.message

});

}

});

router.get(

"/",

authMiddleware,

async(req,res)=>{

const data=

await Escalation.find()

.populate(

"userId",

"name email"

);

res.json(data);

});

module.exports=router;
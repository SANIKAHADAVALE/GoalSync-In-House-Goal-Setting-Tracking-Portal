const express=require("express");

const router=express.Router();

const Cycle=require("../models/Cycle");

const authMiddleware=
require("../middleware/authMiddleware");

// OPEN CYCLE

router.put(
"/open/:cycle",
authMiddleware,
async(req,res)=>{

try{

if(req.user.role!=="Admin"){

return res.status(403).json({

message:"Only Admin"

});

}

await Cycle.updateMany({},

{

isOpen:false

}

);

let cycle=

await Cycle.findOne({

cycleName:req.params.cycle

});

if(!cycle){

cycle=

await Cycle.create({

cycleName:req.params.cycle,

isOpen:true

});

}else{

cycle.isOpen=true;

await cycle.save();

}

res.json({

message:"Cycle Opened",

cycle

});

}catch(error){

res.status(500).json({

message:error.message

});

}

});

// CURRENT CYCLE

router.get(

"/current",

async(req,res)=>{

const cycle=

await Cycle.findOne({

isOpen:true

});

res.json(cycle);

});

module.exports=router;
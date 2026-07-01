const express = require("express");

const Notification = require("../models/Notification");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/",authMiddleware,async(req,res)=>{

try{

const notifications = await Notification.find({

userId:req.user.id

}).sort({

createdAt:-1

});

res.json(notifications);

}catch(error){

res.status(500).json({

message:error.message

});

}

});

router.put("/read/:id",authMiddleware,async(req,res)=>{

try{

await Notification.findByIdAndUpdate(

req.params.id,

{

read:true

}

);

res.json({

message:"Updated"

});

}catch(error){

res.status(500).json({

message:error.message

});

}

});

module.exports = router;
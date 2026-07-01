const express = require("express");

const router = express.Router();

const GoalTemplate =
require("../models/GoalTemplate");

const authMiddleware =
require("../middleware/authMiddleware");

router.get(
"/",
authMiddleware,
async(req,res)=>{

try{

const templates =
await GoalTemplate.find();

res.json(templates);

}catch(error){

res.status(500).json({
message:error.message
});

}

});

router.post(
"/create",
authMiddleware,
async(req,res)=>{

try{

const template =
await GoalTemplate.create(req.body);

res.status(201).json(template);

}catch(error){

res.status(500).json({
message:error.message
});

}

});

module.exports = router;
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const router = express.Router();


// REGISTER
router.post("/register", async(req,res)=>{

    try{

        const existingUser = await User.findOne({
            email:req.body.email
        });

        if(existingUser){
            return res.status(400).json({
                message:"User already exists"
            });
        }

        const hashedPassword =
        await bcrypt.hash(req.body.password,10);

        const user = await User.create({
            name:req.body.name,
            email:req.body.email,
            password:hashedPassword,
            role:req.body.role,
            managerId:req.body.managerId
        });

        res.status(201).json({
            message:"User registered successfully",
            user
        });

    }catch(error){

        res.status(500).json({
            message:error.message
        });
    }

});



// LOGIN
router.post("/login", async(req,res)=>{

    try{

        const user = await User.findOne({
            email:req.body.email
        });

        if(!user){

            return res.status(400).json({
                message:"User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            req.body.password,
            user.password
        );

        if(!isMatch){

            return res.status(400).json({
                message:"Invalid credentials"
            });
        }

        const token = jwt.sign(
  {
    id: user._id,
    email: user.email,
    role: user.role
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

        res.json({
            message:"Login successful",
            token,
            user
        });

    }catch(error){

        res.status(500).json({
            message:error.message
        });
    }

});

module.exports = router;
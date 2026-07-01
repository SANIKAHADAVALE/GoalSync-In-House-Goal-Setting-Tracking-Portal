const mongoose = require("mongoose");

const SharedGoalSchema = new mongoose.Schema(
{
    primaryOwner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    employees:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        }
    ],

    goalTitle:{
        type:String,
        required:true
    },

    description:{
        type:String,
        default:""
    },

    thrustArea:{
        type:String,
        required:true
    },

    uomType:{
        type:String,
        enum:["Min","Max","Timeline","Zero"],
        required:true
    },

    target:{
        type:String,
        required:true
    },

    weightage:{
        type:Number,
        default:10
    },

    achievement:{
        type:String,
        default:"0"
    },

    status:{
        type:String,
        default:"Not Started"
    },

    locked:{
        type:Boolean,
        default:true
    }
},
{
    timestamps:true
});

module.exports =
mongoose.model("SharedGoal",SharedGoalSchema);
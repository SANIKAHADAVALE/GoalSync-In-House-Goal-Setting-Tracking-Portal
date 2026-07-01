const mongoose = require("mongoose");

const GoalTemplateSchema = new mongoose.Schema(
{
    title:{
        type:String,
        required:true
    },

    description:{
        type:String,
        required:true
    },

    thrustArea:{
        type:String,
        required:true
    },

    uomType:{
        type:String,
        default:"Max"
    },

    target:{
        type:Number,
        required:true
    },

    weightage:{
        type:Number,
        required:true
    },

    priority:{
        type:String,
        default:"Medium"
    }
},
{
    timestamps:true
});

module.exports =
mongoose.model("GoalTemplate", GoalTemplateSchema);
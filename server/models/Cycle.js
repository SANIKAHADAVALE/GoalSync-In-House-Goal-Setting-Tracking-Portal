const mongoose = require("mongoose");

const CycleSchema = new mongoose.Schema({

    cycleName:{
        type:String,
        enum:[
            "Goal Setting",
            "Q1",
            "Q2",
            "Q3",
            "Q4"
        ]
    },

    isOpen:{
        type:Boolean,
        default:false
    }

},{
    timestamps:true
});

module.exports =
mongoose.model("Cycle",CycleSchema);
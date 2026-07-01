const mongoose = require("mongoose");

const EscalationSchema = new mongoose.Schema({

    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    goalId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Goal"
    },

    reason:{
        type:String
    },

    level:{
        type:Number,
        default:1
    }

},{
    timestamps:true
});

module.exports=mongoose.model("Escalation",EscalationSchema);
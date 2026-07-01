const mongoose = require("mongoose");

const checkInSchema = new mongoose.Schema(
{
    quarter:{
        type:String,
        enum:["Q1","Q2","Q3","Q4"]
    },

    progress:{
        type:Number,
        min:0,
        max:100,
        default:0
    },

    comment:{
        type:String,
        default:""
    },

    date:{
        type:Date,
        default:Date.now
    }
});

const GoalSchema = new mongoose.Schema(
{
    employeeIds: [
{
type: mongoose.Schema.Types.ObjectId,
ref: "User"
}
],

    thrustArea:{
        type:String,
        required:true,
        trim:true
    },

    goalTitle:{
        type:String,
        required:true,
        trim:true,
        minlength:5,
        maxlength:100
    },

    description:{
        type:String,
        required:true,
        trim:true,
        minlength:10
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

    achievement:{
        type:String,
        default:"0"
    },

    weightage:{
        type:Number,
        required:true,
        min:1,
        max:100
    },

    status:{
        type:String,
        enum:[
            "Not Started",
            "On Track",
            "Completed"
        ],
        default:"Not Started"
    },

    quarter:{
        type:String,
        enum:["Q1","Q2","Q3","Q4"],
        default:"Q1"
    },

    dueDate:{
        type:Date,
        required:true
    },

    priority:{
        type:String,
        enum:["Low","Medium","High"],
        default:"Medium"
    },

    managerComment:{
        type:String,
        default:""
    },

    approved:{
        type:Boolean,
        default:false
    },

    submitted: {
    type: Boolean,
    default: false
},

submittedAt: {
    type: Date
},

approvedAt: {
    type: Date
},

    locked:{
        type:Boolean,
        default:false
    },
evidence:{
    type:String,
    default:""
},

evidenceName:{
    type:String,
    default:""
},
attachments:[
{
    fileName:String,
    filePath:String,
    uploadedAt:{
        type:Date,
        default:Date.now
    }
}
],
    checkIns: [
  {
    quarter: String,
    progress: Number,
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }
]
},
{
    timestamps:true
});

module.exports = mongoose.model("Goal", GoalSchema);
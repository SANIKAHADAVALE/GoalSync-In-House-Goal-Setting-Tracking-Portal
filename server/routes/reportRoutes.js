const express = require("express");
const router = express.Router();

const Goal = require("../models/Goal");
const authMiddleware = require("../middleware/authMiddleware");

const { Parser } = require("json2csv");

router.get(
"/achievement",
authMiddleware,
async(req,res)=>{

try{

if(
req.user.role!=="Admin" &&
req.user.role!=="Manager"
){

return res.status(403).json({

message:"Access Denied"

});

}

const goals =
await Goal.find()
.populate("employeeIds","name email");

const rows=[];

goals.forEach(goal=>{

goal.employeeIds.forEach(emp=>{

rows.push({

Employee:emp.name,

Email:emp.email,

Goal:goal.goalTitle,

Target:goal.target,

Achievement:goal.achievement,

Status:goal.status,

Weightage:goal.weightage,

Quarter:goal.quarter,

Approved:goal.approved

});

});

});

const parser =
new Parser();

const csv =
parser.parse(rows);

res.setHeader(

"Content-Type",

"text/csv"

);

res.setHeader(

"Content-Disposition",

'attachment; filename="AchievementReport.csv"'

);

res.status(200).end(csv);

}

catch(error){

console.log(error);

res.status(500).json({

message:error.message

});

}

});

// ======================================
// CHECK-IN COMPLETION DASHBOARD
// ======================================

router.get("/completion", authMiddleware, async (req, res) => {

    try {

        if (
            req.user.role !== "Admin" &&
            req.user.role !== "Manager"
        ) {

            return res.status(403).json({
                message: "Access Denied"
            });

        }

        const goals = await Goal.find()
            .populate("employeeIds", "name email");

        const dashboard = [];

        goals.forEach(goal => {

            goal.employeeIds.forEach(emp => {

                dashboard.push({

                    employee: emp.name,

                    email: emp.email,

                    goal: goal.goalTitle,

                    quarter: goal.quarter,

                    completed:
                        goal.checkIns &&
                        goal.checkIns.length > 0
                            ? "Completed"
                            : "Pending"

                });

            });

        });

        res.json(dashboard);

    } catch (error) {

        res.status(500).json({

            message: error.message

        });

    }

});

// ==========================================
// ANALYTICS DASHBOARD
// ==========================================

router.get("/analytics", authMiddleware, async (req, res) => {

    try {

        const goals = await Goal.find();

        const analytics = {

            totalGoals: goals.length,

            approvedGoals: goals.filter(g => g.approved).length,

            pendingGoals: goals.filter(g => !g.approved).length,

            completedGoals: goals.filter(g => g.status === "Completed").length,

            onTrackGoals: goals.filter(g => g.status === "On Track").length,

            notStartedGoals: goals.filter(g => g.status === "Not Started").length,

            q1: goals.filter(g => g.quarter === "Q1").length,

            q2: goals.filter(g => g.quarter === "Q2").length,

            q3: goals.filter(g => g.quarter === "Q3").length,

            q4: goals.filter(g => g.quarter === "Q4").length

        };

        res.json(analytics);

    }

    catch(error){

        res.status(500).json({

            message:error.message

        });

    }

});

module.exports=router;
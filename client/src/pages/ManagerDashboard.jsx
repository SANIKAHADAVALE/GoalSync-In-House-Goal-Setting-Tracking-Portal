import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import DashboardLayout from "../components/DashboardLayout";
import {
ResponsiveContainer,
PieChart,
Pie,
Cell,
Tooltip,
Legend,
BarChart,
Bar,
XAxis,
YAxis,
CartesianGrid
} from "recharts";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import TaskAltIcon from "@mui/icons-material/TaskAlt";

function ManagerDashboard() {

 const [goals, setGoals] = useState([]);
const [search, setSearch] = useState("");
const [statusFilter, setStatusFilter] = useState("All");
const [priorityFilter, setPriorityFilter] = useState("All");
const [quarterFilter, setQuarterFilter] = useState("All");

  const token = localStorage.getItem("token");
const downloadReport = async()=>{

try{

const response =
await axios({

url:"http://localhost:5000/api/reports/achievement",

method:"GET",

responseType:"blob",

headers:{

Authorization:`Bearer ${token}`

}

});

const file =
new Blob([response.data]);

const fileURL =
window.URL.createObjectURL(file);

const link =
document.createElement("a");

link.href=fileURL;

link.setAttribute(

"download",

"AchievementReport.csv"

);

document.body.appendChild(link);

link.click();

link.remove();

}
catch(error){

console.log(error);

alert("Unable to download report");

}

};

  // FETCH ALL GOALS
  const fetchGoals = async()=>{

    try{

      const res = await axios.get(
      "http://localhost:5000/api/goals/all",
      {
        headers:{
          Authorization:`Bearer ${token}`
        }
      });

      setGoals(res.data);

    }catch(error){

      console.log(error);
    }
  };


  useEffect(()=>{

    fetchGoals();

  },[]);




  // APPROVE GOAL
const approveGoal = async (id) => {
  try {

    const res = await axios.put(
      `http://localhost:5000/api/goals/approve/${id}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    alert(res.data.message || "Goal Approved");

    fetchGoals();

  } catch (error) {

    console.log(error);

    alert(
      error.response?.data?.message ||
      "Approval Failed"
    );

  }
};

const editGoal = async(id)=>{

    const target =
    prompt("Enter New Target");

    const weightage =
    prompt("Enter New Weightage");

    if(!target || !weightage){

        return;

    }

    try{

        await axios.put(

        `http://localhost:5000/api/goals/manager-edit/${id}`,

        {

            target,

            weightage

        },

        {

            headers:{

                Authorization:`Bearer ${token}`

            }

        }

        );

        alert("Goal Updated");

        fetchGoals();

    }

    catch(error){

        alert(error.response.data.message);

    }

};


  // ADD COMMENT
  const addComment = async(id)=>{

    const managerComment =
    prompt("Enter Comment");

    try{

      await axios.put(
      `http://localhost:5000/api/goals/comment/${id}`,
      {
        managerComment
      },
      {
        headers:{
          Authorization:`Bearer ${token}`
        }
      });

      alert("Comment Added");

      fetchGoals();

    }catch(error){

      console.log(error);
    }
  };

  
const COLORS=[
"#4CAF50",
"#FF9800",
"#2196F3"
];

const pieData=[
{
name:"Approved",
value:goals.filter(g=>g.approved).length
},
{
name:"Pending",
value:goals.filter(g=>!g.approved).length
},
{
name:"Completed",
value:goals.filter(g=>g.status==="Completed").length
}
];

const barData=[
{
name:"Approved",
Goals:goals.filter(g=>g.approved).length
},
{
name:"Pending",
Goals:goals.filter(g=>!g.approved).length
},
{
name:"Completed",
Goals:goals.filter(g=>g.status==="Completed").length
}
];


  return (

    <DashboardLayout>

      <h1>Manager Dashboard</h1>

<div
style={{
display:"flex",
gap:"20px",
marginBottom:"25px",
flexWrap:"wrap"
}}
>

<div style={cardStyle}>
<h3>Total Goals</h3>
<h2>{goals.length}</h2>
</div>

<div style={cardStyle}>
<h3>Approved</h3>
<h2>{goals.filter(g=>g.approved).length}</h2>
</div>

<div style={cardStyle}>
<h3>Pending</h3>
<h2>{goals.filter(g=>!g.approved).length}</h2>
</div>

<div style={cardStyle}>
<h3>Completed</h3>
<h2>{goals.filter(g=>g.status==="Completed").length}</h2>
</div>

</div>
<div
style={{
display:"flex",
gap:"20px",
flexWrap:"wrap",
marginBottom:"30px"
}}
>

<StatsCard
title="Total Goals"
value={goals.length}
icon={<AssignmentIcon fontSize="large" />}
color="#1565c0"
/>

<StatsCard
title="Approved"
value={goals.filter(g=>g.approved).length}
icon={<CheckCircleIcon fontSize="large" />}
color="#2e7d32"
/>

<StatsCard
title="Pending"
value={goals.filter(g=>!g.approved).length}
icon={<PendingIcon fontSize="large" />}
color="#ef6c00"
/>

<StatsCard
title="Completed"
value={goals.filter(g=>g.status==="Completed").length}
icon={<TaskAltIcon fontSize="large" />}
color="#8e24aa"
/>

</div>
<div
style={{
display:"flex",
gap:"30px",
margin:"30px 0",
flexWrap:"wrap"
}}
>

<div
style={{
flex:1,
background:"#fff",
padding:"20px",
borderRadius:"15px",
boxShadow:"0 5px 15px rgba(0,0,0,.15)"
}}
>

<h2 style={{textAlign:"center"}}>
Goal Status
</h2>

<ResponsiveContainer
width="100%"
height={300}
>

<PieChart>

<Pie
data={pieData}
dataKey="value"
outerRadius={100}
label
>

{
pieData.map((entry,index)=>(
<Cell
key={index}
fill={COLORS[index]}
/>
))
}

</Pie>

<Tooltip/>

<Legend/>

</PieChart>

</ResponsiveContainer>

</div>

<div
style={{
flex:1,
background:"#fff",
padding:"20px",
borderRadius:"15px",
boxShadow:"0 5px 15px rgba(0,0,0,.15)"
}}
>

<h2 style={{textAlign:"center"}}>
Goals Overview
</h2>

<ResponsiveContainer
width="100%"
height={300}
>

<BarChart
data={barData}
>

<CartesianGrid strokeDasharray="3 3"/>

<XAxis dataKey="name"/>

<YAxis/>

<Tooltip/>

<Legend/>

<Bar
dataKey="Goals"
fill="#1976d2"
radius={[10,10,0,0]}
/>

</BarChart>

</ResponsiveContainer>

</div>

</div>
<input
type="text"
placeholder="Search Employee or Goal"
value={search}
onChange={(e)=>setSearch(e.target.value)}
style={{
padding:"10px",
width:"300px",
marginBottom:"15px"
}}
/>

<select
value={statusFilter}
onChange={(e)=>setStatusFilter(e.target.value)}
style={{
marginLeft:"10px",
padding:"10px"
}}
>

<option>All</option>

<option>Not Started</option>

<option>On Track</option>

<option>Completed</option>

</select>

<select
value={priorityFilter}
onChange={(e)=>setPriorityFilter(e.target.value)}
style={{
marginLeft:"10px",
padding:"10px"
}}
>

<option>All</option>

<option>High</option>

<option>Medium</option>

<option>Low</option>

</select>

<select
value={quarterFilter}
onChange={(e)=>setQuarterFilter(e.target.value)}
style={{
marginLeft:"10px",
padding:"10px"
}}
>

<option>All</option>

<option>Q1</option>

<option>Q2</option>

<option>Q3</option>

<option>Q4</option>

</select>


<button

onClick={downloadReport}

style={{

padding:"10px 20px",

background:"green",

color:"white",

border:"none",

marginBottom:"20px",

cursor:"pointer"

}}

>

Download Achievement Report

</button>


      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse:"collapse"
        }}
      >

        <thead style={{
          background:"#222",
          color:"white"
        }}>

          <tr>

            <th>Employee</th>
            <th>Goal</th>
            <th>Target</th>
            <th>Achievement</th>
            <th>Status</th>
            <th>Priority</th>
<th>Quarter</th>
<th>Due Date</th>
<th>Weightage</th>

            <th>Approved</th>
            <th>Comment</th>
            <th>Check-ins</th>
            <th>Actions</th>

          </tr>

        </thead>


        <tbody>

          {
            goals
.filter(goal=>{

const employee =
goal.employeeIds
  ?.map(emp => emp.name)
  .join(", ")
  .toLowerCase() || "";

const title =
goal.goalTitle.toLowerCase();

const matchesSearch =
employee.includes(search.toLowerCase()) ||
title.includes(search.toLowerCase());

const matchesStatus =
statusFilter==="All" ||
goal.status===statusFilter;

const matchesPriority =
priorityFilter==="All" ||
goal.priority===priorityFilter;

const matchesQuarter =
quarterFilter==="All" ||
goal.quarter===quarterFilter;

return(
matchesSearch &&
matchesStatus &&
matchesPriority &&
matchesQuarter
);

})
.map(goal=>(
            

              <tr key={goal._id}>

                <td>
  {
    goal.employeeIds?.length > 0
      ? goal.employeeIds.map(emp => emp.name).join(", ")
      : "No Employee Assigned"
  }
</td>

                <td>
                  {goal.goalTitle}
                </td>

                <td>
                  {goal.target}
                </td>

                <td>
                  {goal.achievement}
                </td>
<td>

<StatusBadge
status={goal.status}
/>

</td>
                

                <td>{goal.priority}</td>

<td>{goal.quarter}</td>

<td>
{
goal.dueDate
?
new Date(goal.dueDate).toLocaleDateString()
:
"-"
}
</td>
<td>{goal.weightage}%</td>

                <td>
                  {
                    goal.approved
                    ?
                    "Yes"
                    :
                    "No"
                  }
                </td>

                <td>
                  {goal.managerComment}
                </td>

                <td>
  {goal.checkIns?.length > 0 ? (
    <>
      <b>{goal.checkIns.length} Check-ins</b>

      {goal.checkIns.map((item, index) => (
        <div
          key={index}
          style={{
            border: "1px solid #ddd",
            marginTop: "5px",
            padding: "5px",
            borderRadius: "5px",
            background: "#f8f8f8"
          }}
        >
          <b>{item.quarter}</b>

          <br />

          Progress: {item.progress}%

          <br />

          Comment: {item.comment}
        </div>
      ))}
    </>
  ) : (
    "No Check-ins"
  )}
</td>



                <td>

                  <button
  onClick={() => window.location.href = "/create-goal"}
  style={{
    padding: "10px",
    marginBottom: "20px",
    background: "blue",
    color: "white",
    border: "none"
  }}
>
  + Create Goal
</button>

{

!goal.approved && (

<button

onClick={()=>editGoal(goal._id)}

style={{

marginRight:"10px"

}}

>

Edit

</button>

)

}

                  <button
  disabled={goal.approved}
  onClick={() => approveGoal(goal._id)}
  style={{
    marginRight: "10px",
    background: goal.approved ? "gray" : "green",
    color: "white",
    padding: "8px",
    border: "none",
    cursor: goal.approved ? "not-allowed" : "pointer"
  }}
>
                    Approve
                  </button>



                  <button
                    onClick={()=>
                    addComment(goal._id)}
                  >
                    Add Comment
                  </button>

                </td>

              </tr>
            ))
          }

        </tbody>

      </table>

    </DashboardLayout>
  );
}
const cardStyle = {

background:"#f5f5f5",

padding:"20px",

borderRadius:"10px",

width:"180px",

textAlign:"center",

boxShadow:"0 2px 8px rgba(0,0,0,0.2)"

};

export default ManagerDashboard;
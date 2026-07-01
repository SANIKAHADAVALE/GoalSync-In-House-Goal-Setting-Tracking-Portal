import { useEffect, useState } from "react";

import axios from "axios";
import Sidebar from "../components/Sidebar";
import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PeopleIcon from "@mui/icons-material/People";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import { CSVLink } from "react-csv";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import Dashboard from "./Dashboard";



function AdminDashboard() {

  const token = localStorage.getItem("token");

  const [goals,setGoals] = useState([]);

const openCycle=
async(name)=>{

try{

await axios.put(

`http://localhost:5000/api/cycles/open/${name}`,

{},

{

headers:{

Authorization:

`Bearer ${token}`

}

}

);

alert(name+" Opened");

}catch(error){

alert(error.response.data.message);

}

};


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


const unlockGoal = async(id)=>{

try{

await axios.put(

`http://localhost:5000/api/admin/unlock/${id}`,

{},

{

headers:{

Authorization:`Bearer ${token}`

}

}

);

alert("Goal Unlocked");

fetchGoals();

}catch(error){

alert(error.response.data.message);

}

};

const runEscalation=
async()=>{

try{

const res=
await axios.post(

"http://localhost:5000/api/escalations/run",

{},

{

headers:{

Authorization:`Bearer ${token}`

}

}

);

alert(res.data.message);

}catch(error){

alert(error.response.data.message);

}

};


  // ANALYTICS
  const totalGoals = goals.length;

  const approvedGoals =
  goals.filter(goal => goal.approved).length;

  const completedGoals =
  goals.filter(goal =>
    goal.status === "Completed"
  ).length;

  const onTrackGoals =
  goals.filter(goal =>
    goal.status === "On Track"
  ).length;

  // UNIQUE EMPLOYEES
const employees = [
  ...new Set(
    goals.flatMap(goal =>
      goal.employeeIds?.map(emp => emp.email) || []
    )
  )
];



// CSV DATA
const csvData = goals.map(goal => ({

  Employee:
    goal.employeeIds?.map(emp => emp.name).join(", "),

  Goal:
    goal.goalTitle,

  Target:
    goal.target,

  Achievement:
    goal.achievement,

  Status:
    goal.status,

  Approved:
    goal.approved
      ? "Yes"
      : "No"
}));



  // PIE CHART DATA
  const COLORS = [
  "#4CAF50",
  "#2196F3",
  "#FF9800",
  "#F44336"
];

const pieData = [
  {
    name: "Completed",
    value: completedGoals
  },
  {
    name: "On Track",
    value: onTrackGoals
  },
  {
    name: "Pending",
    value:
      totalGoals -
      completedGoals -
      onTrackGoals
  }
];

const barData = goals.map(goal => ({
  name: goal.goalTitle,
  Target: Number(goal.target),
  Achievement: Number(goal.achievement)
}));
  return (


    <DashboardLayout>

      <h1>Admin Analytics Dashboard</h1>
<CSVLink
  data={csvData}
  filename={"GoalSync_Report.csv"}
  style={{
    padding:"12px 20px",
    background:"green",
    color:"white",
    textDecoration:"none",
    borderRadius:"5px",
    display:"inline-block",
    marginBottom:"20px"
  }}
>
  Download CSV Report
</CSVLink>



      {/* CARDS */}

      <div style={{
        display:"grid",
        gridTemplateColumns:
        "repeat(4,1fr)",
        gap:"20px",
        marginBottom:"40px"
      }}>

        <div style={cardStyle}>
          <h2>Total Goals</h2>
          <h1>{totalGoals}</h1>
        </div>



        <div style={cardStyle}>
          <h2>Approved Goals</h2>
          <h1>{approvedGoals}</h1>
        </div>



        <div style={cardStyle}>
          <h2>Completed Goals</h2>
          <h1>{completedGoals}</h1>
        </div>



        <div style={cardStyle}>
          <h2>Total Employees</h2>
          <h1>{employees.length}</h1>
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
value={totalGoals}
icon={<AssignmentIcon fontSize="large" />}
color="#1565c0"
/>

<StatsCard
title="Approved"
value={approvedGoals}
icon={<CheckCircleIcon fontSize="large" />}
color="#2e7d32"
/>

<StatsCard
title="Completed"
value={completedGoals}
icon={<TaskAltIcon fontSize="large" />}
color="#8e24aa"
/>

<StatsCard
title="Employees"
value={employees.length}
icon={<PeopleIcon fontSize="large" />}
color="#ff9800"
/>

</div>



      {/* CHARTS */}

      <div style={{
        display:"flex",
        gap:"50px",
        marginBottom:"50px",
        flexWrap:"wrap"
      }}>



        {/* PIE CHART */}

        

          <div
style={{
background:"#fff",
padding:"20px",
borderRadius:"15px",
boxShadow:"0 4px 15px rgba(0,0,0,0.15)",
flex:1
}}
>

<h2 style={{textAlign:"center"}}>
Goal Status Distribution
</h2>

<ResponsiveContainer width="100%" height={350}>

<PieChart>

<Pie
data={pieData}
cx="50%"
cy="50%"
outerRadius={120}
dataKey="value"
label
>

{
pieData.map((entry,index)=>(

<Cell
key={index}
fill={COLORS[index % COLORS.length]}
/>

))
}

</Pie>

<Tooltip/>

<Legend/>

</PieChart>

</ResponsiveContainer>

</div>





        {/* BAR CHART */}

        <div
style={{
background:"#fff",
padding:"20px",
borderRadius:"15px",
boxShadow:"0 4px 15px rgba(0,0,0,0.15)",
flex:2
}}
>

<h2 style={{textAlign:"center"}}>
Target vs Achievement
</h2>

<ResponsiveContainer
width="100%"
height={350}
>

<BarChart data={barData}>

<CartesianGrid strokeDasharray="3 3"/>

<XAxis
dataKey="name"
/>

<YAxis/>

<Tooltip/>

<Legend/>

<Bar
dataKey="Target"
fill="#1976d2"
radius={[8,8,0,0]}
/>

<Bar
dataKey="Achievement"
fill="#43a047"
radius={[8,8,0,0]}
/>

</BarChart>

</ResponsiveContainer>

</div>

      </div>
<div
style={{

marginBottom:"20px"

}}
>

<button
onClick={()=>openCycle("Goal Setting")}
>

Goal Setting

</button>

<button
onClick={()=>openCycle("Q1")}
>

Q1

</button>

<button
onClick={()=>openCycle("Q2")}
>

Q2

</button>

<button
onClick={()=>openCycle("Q3")}
>

Q3

</button>

<button
onClick={()=>openCycle("Q4")}
>

Q4

</button>

<button

onClick={runEscalation}

style={{

padding:"10px",

background:"red",

color:"white",

border:"none",

marginBottom:"20px"

}}

>

Run Escalation

</button>

</div>






      {/* TABLE */}

      <h2>All Goals Overview</h2>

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
            <th>Approved</th>
            <th>Locked</th>

<th>Action</th>

          </tr>

        </thead>


        <tbody>

          {
            goals.map((goal)=>(

              <tr key={goal._id}>

                <td>
  {
    goal.employeeIds?.length > 0
      ? goal.employeeIds.map(emp => emp.name).join(", ")
      : "No Employee"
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
<td>

{

goal.locked ?

"Yes"

:

"No"

}

</td>
<td>

{

goal.locked &&

(

<button
onClick={()=>unlockGoal(goal._id)}
style={{
marginLeft:"10px",
background:"orange",
color:"white",
border:"none",
padding:"5px 10px",
cursor:"pointer"
}}
>
Unlock
</button>

)
}
</td>
                <td>
                  {
                    goal.approved
                    ?
                    "Yes"
                    :
                    "No"
                  }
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

  background:"#f4f4f4",
  padding:"20px",
  borderRadius:"10px",
  textAlign:"center"
};

export default AdminDashboard;
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import DashboardLayout from "../components/DashboardLayout";
import ProgressBar from "../components/ProgressBar";

import StatusBadge from "../components/StatusBadge";
import StatsCard from "../components/StatsCard";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";


function Dashboard() {

  const token = localStorage.getItem("token");

  const [goals, setGoals] = useState([]);
const [notifications, setNotifications] = useState([]);
const [showNotifications, setShowNotifications] = useState(false);
const [templates, setTemplates] = useState([]);
const [selectedTemplate, setSelectedTemplate] = useState("");
const [formData, setFormData] = useState({
  employeeIds: [],
  thrustArea:"",
  goalTitle:"",
  description:"",
  uomType:"Min",
  target:"",
  weightage:"",
  priority:"Medium",
  dueDate:"",
  quarter:"Q1"
});
  // FETCH GOALS
  const fetchGoals = async()=>{

    try{

      const res = await axios.get(
      "http://localhost:5000/api/goals/my-goals",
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

  const fetchNotifications = async () => {

  try {

    const res = await axios.get(
      "http://localhost:5000/api/notifications",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setNotifications(res.data);

  } catch (error) {

    console.log(error);

  }

};

useEffect(() => {

  fetchGoals();
  fetchNotifications();
  fetchTemplates();

}, []);


const fetchTemplates = async () => {

  try {

    const res = await axios.get(
      "http://localhost:5000/api/templates",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setTemplates(res.data);

  } catch (error) {

    console.log(error);

  }

};

  // CREATE GOAL
  const handleSubmit = async(e)=>{

    e.preventDefault();

    try{
      if(formData.goalTitle.trim().length < 5){

    return alert("Goal title must contain at least 5 characters.");
}

if(formData.description.trim().length < 10){

    return alert("Description should contain at least 10 characters.");
}

if(Number(formData.weightage) < 1){

    return alert("Weightage should be greater than 0.");
}

if(Number(formData.weightage) > 100){

    return alert("Weightage cannot exceed 100.");
}

if(!formData.dueDate){

    return alert("Please select a due date.");
}

const today = new Date();
const selectedDate = new Date(formData.dueDate);

today.setHours(0,0,0,0);

if(selectedDate < today){

    return alert("Due date cannot be in the past.");
}

      await axios.post(
      "http://localhost:5000/api/goals/create",
      formData,
      {
        headers:{
          Authorization:`Bearer ${token}`
        }
      });

      toast.success("Goal Created Successfully");
setFormData({
  employeeIds: [],
  thrustArea:"",
  goalTitle:"",
  description:"",
  uomType:"Min",
  target:"",
  weightage:"",
  priority:"Medium",
  dueDate:"",
  quarter:"Q1"
});

      fetchGoals();

    }catch(error){

      alert(error.response.data.message);
    }
  };

  



  // UPDATE GOAL
  const updateGoal = async(id)=>{

    const achievement =
    prompt("Enter Achievement");
const quarter =
prompt("Quarter (Q1/Q2/Q3/Q4)");

const progress =
prompt("Progress (%)");


const comment =
prompt("Comment");
    const status =
    prompt("Enter Status");

    try{

      await axios.put(
      `http://localhost:5000/api/goals/update/${id}`,
      {
        achievement,
        status
      },
      {
        headers:{
          Authorization:`Bearer ${token}`
        }
      });

      await axios.put(

`http://localhost:5000/api/goals/checkin/${id}`,

{

quarter,

progress,

comment

},

{

headers:{

Authorization:`Bearer ${token}`

}

}

);

      toast.success("Goal Updated");

      fetchGoals();

    }catch(error){

      console.log(error);
    }
  };


const uploadEvidence=async(id,e)=>{

const formData=new FormData();

formData.append(

"file",

e.target.files[0]

);

try{

await axios.put(

`http://localhost:5000/api/goals/upload/${id}`,

formData,

{

headers:{

Authorization:`Bearer ${token}`,

"Content-Type":

"multipart/form-data"

}

}

);

alert("Evidence Uploaded");

fetchGoals();

}catch(error){

console.log(error);

}

};


  // APPROVE GOAL
  const approveGoal = async(id)=>{

    try{

      await axios.put(
      `http://localhost:5000/api/goals/approve/${id}`,
      {},
      {
        headers:{
          Authorization:`Bearer ${token}`
        }
      });

      toast.success("Goal Approved");

      fetchGoals();

    }catch(error){

      console.log(error);
    }
  };


const submitGoal = async(id)=>{

    try{

        await axios.put(

        `http://localhost:5000/api/goals/submit/${id}`,

        {},

        {

            headers:{

                Authorization:`Bearer ${token}`

            }

        });

        toast.success("Goal Submitted");

        fetchGoals();

    }

    catch(error){

        alert(error.response.data.message);

    }

};

  // LOGOUT
  const logout = ()=>{

    localStorage.removeItem("token");

    window.location.href="/";
  };




  return (
    <DashboardLayout>


      {/* HEADER */}

      <div style={{
        display:"flex",
        justifyContent:"space-between",
        alignItems:"center"
      }}>

        <h1>GoalSync Dashboard</h1>

        <div>

<button
onClick={() =>
setShowNotifications(!showNotifications)
}
style={{
padding:"10px 20px",
background:"#1976d2",
color:"white",
border:"none",
cursor:"pointer",
marginRight:"10px"
}}
>
🔔 Notifications ({notifications.filter(n=>!n.read).length})
</button>

<button
onClick={logout}
style={{
padding:"10px 20px",
background:"red",
color:"white",
border:"none",
cursor:"pointer"
}}
>
Logout
</button>

</div>

      </div>
<div
style={{
display:"flex",
gap:"20px",
flexWrap:"wrap",
margin:"25px 0"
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

</div>




      {/* FORM */}

      <div style={{
        background:"#f4f4f4",
        padding:"20px",
        borderRadius:"10px",
        marginBottom:"30px"
      }}>

        <h3>Use Goal Template</h3>

<select
  value={selectedTemplate}
  onChange={(e) => {

    setSelectedTemplate(e.target.value);

    const template = templates.find(
      t => t._id === e.target.value
    );

    if (!template) return;

    setFormData({

      ...formData,

      thrustArea: template.thrustArea,

      goalTitle: template.title,

      description: template.description,

      uomType: template.uomType,

      target: template.target,

      weightage: template.weightage,

      priority: template.priority

    });

  }}
  style={inputStyle}
>

<option value="">
Select Goal Template
</option>

{

templates.map(template => (

<option
key={template._id}
value={template._id}
>

{template.title}

</option>

))

}

</select>

        <h2>Create Goal</h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Thrust Area"
            value={formData.thrustArea}
            onChange={(e)=>
            setFormData({
              ...formData,
              thrustArea:e.target.value
            })}
            style={inputStyle}
          />



          <input
            type="text"
            placeholder="Goal Title"
            value={formData.goalTitle}
            onChange={(e)=>
            setFormData({
              ...formData,
              goalTitle:e.target.value
            })}
            style={inputStyle}
          />



          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e)=>
            setFormData({
              ...formData,
              description:e.target.value
            })}
            style={inputStyle}
          />



          <select
            value={formData.uomType}
            onChange={(e)=>
            setFormData({
              ...formData,
              uomType:e.target.value
            })}
            style={inputStyle}
          >

            <option value="Min">Min</option>
            <option value="Max">Max</option>
            <option value="Timeline">Timeline</option>
            <option value="Zero">Zero</option>

          </select>




          <input
            type="text"
            placeholder="Target"
            value={formData.target}
            onChange={(e)=>
            setFormData({
              ...formData,
              target:e.target.value
            })}
            style={inputStyle}
          />



          <input
            type="number"
            placeholder="Weightage"
            value={formData.weightage}
            onChange={(e)=>
            setFormData({
              ...formData,
              weightage:e.target.value
            })}
            style={inputStyle}
          />

          <select
value={formData.priority}
onChange={(e)=>
setFormData({
    ...formData,
    priority:e.target.value
})}
style={inputStyle}
>

<option value="Low">Low</option>
<option value="Medium">Medium</option>
<option value="High">High</option>

</select>

<select
value={formData.quarter}
onChange={(e)=>
setFormData({
    ...formData,
    quarter:e.target.value
})}
style={inputStyle}
>

<option value="Q1">Q1</option>
<option value="Q2">Q2</option>
<option value="Q3">Q3</option>
<option value="Q4">Q4</option>

</select>

<input
type="date"
value={formData.dueDate}
onChange={(e)=>
setFormData({
    ...formData,
    dueDate:e.target.value
})}
style={inputStyle}
/>


          <button
            type="submit"
            style={{
              padding:"12px 20px",
              background:"blue",
              color:"white",
              border:"none",
              cursor:"pointer"
            }}
          >
            Create Goal
          </button>

        </form>

      </div>

      <h2>Notifications</h2>
{
showNotifications && (

<div
style={{
position:"absolute",
right:"30px",
top:"80px",
width:"350px",
maxHeight:"400px",
overflowY:"auto",
background:"white",
border:"1px solid #ddd",
boxShadow:"0 4px 15px rgba(0,0,0,0.2)",
borderRadius:"10px",
padding:"15px",
zIndex:1000
}}
>

<h3>Notifications</h3>

{
notifications.length===0
?

<p>No notifications available.</p>

:

notifications.map(item=>(

<div
key={item._id}
style={{
padding:"10px",
marginBottom:"10px",
background:item.read ? "#f5f5f5" : "#dbeafe",
borderRadius:"8px"
}}
>

<b>{item.title}</b>

<p>{item.message}</p>

<small>

{
new Date(item.createdAt)
.toLocaleString()
}

</small>

</div>

))

}

</div>

)
}





      {/* GOALS TABLE */}

      <h2>My Goals</h2>

      <table
        border="1"
        cellPadding="12"
        width="100%"
        style={{
          borderCollapse:"collapse"
        }}
      >

        <thead
style={{
background:"#1976d2",
color:"white",
fontSize:"16px"
}}
>

          <tr>

            <th>Title</th>
            <th>Target</th>
            <th>Achievement</th>
            <th>Status</th>
            <th>Progress</th>
            <th>Weightage</th>
            <th>Priority</th>
<th>Quarter</th>
<th>Due Date</th>
            <th>Approved</th>
            <th>Actions</th>
            <th>Submitted</th>

          </tr>

        </thead>


        <tbody>

          {
            goals.map((goal)=>{

              const progress =
              (
                Number(goal.achievement)
                /
                Number(goal.target)
              ) * 100;

              return(

                <tr
key={goal._id}
style={{
background:"#fff",
transition:"0.2s"
}}
>

                  <td>{goal.goalTitle}</td>

                  <td>{goal.target}</td>

                  <td>{goal.achievement}</td>

                  <td>

<StatusBadge
status={goal.status}
/>

</td>

                  <td>

<ProgressBar
value={progress}
/>

</td>

                  <td>
                    {goal.weightage}%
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
<td>

{

goal.submitted

?

"Yes"

:

"No"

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
              <td>

                {
!goal.submitted && (

<button

onClick={()=>submitGoal(goal._id)}

style={{marginRight:"10px"}}

>

Submit

</button>

)
}
    {
!goal.locked ?

(

<button

onClick={()=>updateGoal(goal._id)}
style={{

    marginRight:"10px",

    background:goal.locked ? "#999" : "#1976d2",

    color:"white",

    cursor:goal.locked ? "not-allowed" : "pointer",

    border:"none",

    padding:"8px 14px"

}}
>

Update

</button>


)

:

(

<button disabled>

Locked

</button>

)

}
<input

type="file"

onChange={(e)=>

uploadEvidence(

goal._id,

e

)

}

/>
{

goal.evidenceName &&

<a

href={`http://localhost:5000/${goal.evidence}`}

target="_blank"

rel="noreferrer"

>

View Evidence

</a>

}
 
                    {

goal.submitted && !goal.approved && (

<button

onClick={()=>approveGoal(goal._id)}

style={{
background:"#2e7d32",
color:"white",
padding:"10px 18px",
border:"none",
borderRadius:"8px",
cursor:"pointer",
fontWeight:"bold"
}}

>

Approve

</button>

)

}

                  </td>

                </tr>
              );
            })
          }

        </tbody>

      </table>

    </DashboardLayout>
  );
}



const inputStyle = {

  width:"100%",
  padding:"10px",
  marginBottom:"10px"
};

export default Dashboard;
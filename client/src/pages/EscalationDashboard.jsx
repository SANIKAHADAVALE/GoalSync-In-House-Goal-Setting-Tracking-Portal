import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AssignmentLateIcon from "@mui/icons-material/AssignmentLate";
import ErrorIcon from "@mui/icons-material/Error";
import SearchIcon from "@mui/icons-material/Search";

function EscalationDashboard(){

const token=
localStorage.getItem("token");

const [rows,setRows]=
useState([]);
const [search,setSearch]=useState("");
const [levelFilter,setLevelFilter]=useState("All");
useEffect(()=>{

fetchEscalations();

},[]);

const fetchEscalations=
async()=>{

const res=
await axios.get(

"http://localhost:5000/api/escalations",

{

headers:{

Authorization:`Bearer ${token}`

}

}

);

setRows(res.data);

};

return(
<>
<Sidebar/>

<div
style={{
marginLeft:"240px",
padding:"30px",
background:"#f5f7fb",
minHeight:"100vh"
}}
>

<h1
style={{
color:"#1565C0",
marginBottom:"25px"
}}
>
🚨 Escalation Center
</h1>

{/* Summary Cards */}

<div
style={{
display:"grid",
gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",
gap:"20px",
marginBottom:"30px"
}}
>

<Card
title="Total Escalations"
value={rows.length}
color="#1565C0"
icon={<AssignmentLateIcon fontSize="large"/>}
/>

<Card
title="High Level"
value={rows.filter(r=>r.level==="High").length}
color="#d32f2f"
icon={<WarningAmberIcon fontSize="large"/>}
/>

<Card
title="Medium Level"
value={rows.filter(r=>r.level==="Medium").length}
color="#f57c00"
icon={<ErrorIcon fontSize="large"/>}
/>

<Card
title="Low Level"
value={rows.filter(r=>r.level==="Low").length}
color="#43a047"
icon={<AssignmentLateIcon fontSize="large"/>}
/>

</div>

{/* Search */}

<div
style={{
display:"flex",
gap:"20px",
marginBottom:"25px"
}}
>

<div
style={{
display:"flex",
alignItems:"center",
background:"white",
padding:"10px",
borderRadius:"10px",
flex:1,
boxShadow:"0 2px 8px rgba(0,0,0,.1)"
}}
>

<SearchIcon/>

<input

type="text"

placeholder="Search User"

value={search}

onChange={(e)=>setSearch(e.target.value)}

style={{
border:"none",
outline:"none",
marginLeft:"10px",
width:"100%"
}}

/>

</div>

<select

value={levelFilter}

onChange={(e)=>setLevelFilter(e.target.value)}

style={{
padding:"10px",
borderRadius:"10px"
}}
>

<option>All</option>
<option>High</option>
<option>Medium</option>
<option>Low</option>

</select>

</div>

{/* Table */}

<div
style={{
background:"white",
padding:"20px",
borderRadius:"15px",
boxShadow:"0 4px 15px rgba(0,0,0,.15)"
}}
>

<table
width="100%"
cellPadding="12"
style={{
borderCollapse:"collapse"
}}
>

<thead>

<tr
style={{
background:"#1565C0",
color:"white"
}}
>

<th>User</th>
<th>Reason</th>
<th>Level</th>

</tr>

</thead>

<tbody>

{
rows

.filter(item=>{

const matchesSearch=
item.userId?.name
?.toLowerCase()
.includes(search.toLowerCase());

const matchesLevel=
levelFilter==="All" ||
item.level===levelFilter;

return matchesSearch && matchesLevel;

})

.map(item=>(

<tr
key={item._id}
style={{
borderBottom:"1px solid #ddd"
}}
>

<td>

{item.userId?.name}

</td>

<td>

{item.reason}

</td>

<td>

<span
style={{
padding:"6px 12px",
borderRadius:"20px",
background:
item.level==="High"
?
"#ffebee"
:
item.level==="Medium"
?
"#fff3e0"
:
"#e8f5e9",

color:
item.level==="High"
?
"#d32f2f"
:
item.level==="Medium"
?
"#ef6c00"
:
"#2e7d32",

fontWeight:"bold"
}}
>

{item.level}

</span>

</td>

</tr>

))

}

</tbody>

</table>

</div>

</div>

</>


);

}
function Card({

title,

value,

color,

icon

}){

return(

<div
style={{
background:color,
color:"white",
padding:"25px",
borderRadius:"15px",
display:"flex",
justifyContent:"space-between",
alignItems:"center",
boxShadow:"0 5px 20px rgba(0,0,0,.2)"
}}
>

<div>

<h3>{title}</h3>

<h1>{value}</h1>

</div>

<div>

{icon}

</div>

</div>

);

}

export default EscalationDashboard;
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import {
Pie,
Bar
} from "react-chartjs-2";

import {
Chart as ChartJS,
ArcElement,
Tooltip,
Legend,
CategoryScale,
LinearScale,
BarElement
} from "chart.js";

ChartJS.register(
ArcElement,
Tooltip,
Legend,
CategoryScale,
LinearScale,
BarElement
);


function AnalyticsDashboard(){

const token=
localStorage.getItem("token");

const [data,setData]=useState({});

useEffect(()=>{

fetchAnalytics();

},[]);

const fetchAnalytics=async()=>{

const res=await axios.get(

"http://localhost:5000/api/reports/analytics",

{

headers:{

Authorization:`Bearer ${token}`

}

}

);

setData(res.data);

};

const chartData = {

labels:[
"Completed",
"On Track",
"Not Started"
],

datasets:[

{

label:"Goals",

data:[

data.completedGoals || 0,

data.onTrackGoals || 0,

data.notStartedGoals || 0

],

backgroundColor:[

"#4CAF50",

"#2196F3",

"#FF9800"

],

borderColor:[

"#388E3C",

"#1565C0",

"#EF6C00"

],

borderWidth:2,

hoverOffset:18

}

]

};

const barData={

labels:[

"Completed",

"Approved",

"Pending"

],

datasets:[

{

label:"Goals",

data:[

data.completedGoals || 0,

data.approvedGoals || 0,

data.pendingGoals || 0

],

backgroundColor:[

"#4CAF50",

"#3F51B5",

"#F44336"

],

borderRadius:8

}

]

};

const options={

responsive:true,

plugins:{

legend:{

position:"bottom"

},

title:{

display:true,

text:"Goal Analytics"

}

}

};

return(

<>

<Sidebar/>

<div

style={{

marginLeft:"240px",

padding:"30px"

}}

>

<h1>

Analytics Dashboard

</h1>

<div
style={{
display:"grid",
gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",
gap:"20px",
marginBottom:"40px"
}}
>

<Card
title="Total Goals"
value={data.totalGoals}
color="#1565C0"
/>

<Card
title="Approved Goals"
value={data.approvedGoals}
color="#43A047"
/>

<Card
title="Pending Goals"
value={data.pendingGoals}
color="#FB8C00"
/>

<Card
title="Completed Goals"
value={data.completedGoals}
color="#8E24AA"
/>

</div>

<div

style={{

display:"flex",

gap:"30px",

flexWrap:"wrap"

}}

>

<div

style={{

flex:1,

background:"white",

padding:"20px",

borderRadius:"15px",

boxShadow:"0 5px 18px rgba(0,0,0,.15)"

}}

>

<h2 style={{textAlign:"center"}}>

Goal Status

</h2>

<Pie

data={chartData}

options={options}

/>

</div>

<div

style={{

flex:1,

background:"white",

padding:"20px",

borderRadius:"15px",

boxShadow:"0 5px 18px rgba(0,0,0,.15)"

}}

>

<h2 style={{textAlign:"center"}}>

Performance Summary

</h2>

<Bar

data={barData}

options={options}

/>

</div>

</div>
<h2 style={{marginTop:"40px"}}>

Overall Progress

</h2>

<div style={{marginBottom:"25px"}}>

<p>Completed Goals</p>

<progress

value={data.completedGoals}

max={data.totalGoals}

style={{width:"100%",height:"20px"}}

/>

</div>

<div style={{marginBottom:"25px"}}>

<p>Approved Goals</p>

<progress

value={data.approvedGoals}

max={data.totalGoals}

style={{width:"100%",height:"20px"}}

/>

</div>

</div>
<h2 style={{marginTop:"40px"}}>

Overall Progress

</h2>

<div style={{marginBottom:"25px"}}>

<p>Completed Goals</p>

<progress

value={data.completedGoals}

max={data.totalGoals}

style={{width:"100%",height:"20px"}}

/>

</div>

<div style={{marginBottom:"25px"}}>

<p>Approved Goals</p>

<progress

value={data.approvedGoals}

max={data.totalGoals}

style={{width:"100%",height:"20px"}}

/>

</div>

</>

);

}
function Card({

title,

value,

color

}){

return(

<div

style={{

background:color,

color:"white",

padding:"25px",

borderRadius:"15px",

textAlign:"center",

boxShadow:"0 5px 20px rgba(0,0,0,.2)"

}}

>

<h3>{title}</h3>

<h1>{value || 0}</h1>

</div>

);

}

export default AnalyticsDashboard;
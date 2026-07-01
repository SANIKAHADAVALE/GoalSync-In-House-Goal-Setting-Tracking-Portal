import {useEffect,useState} from "react";
import axios from "axios";

function GoalTemplates(){

const token =
localStorage.getItem("token");

const [templates,setTemplates]=
useState([]);

useEffect(()=>{

fetchTemplates();

},[]);

const fetchTemplates=async()=>{

const res=await axios.get(

"http://localhost:5000/api/templates",

{
headers:{
Authorization:`Bearer ${token}`
}
}

);

setTemplates(res.data);

};

return(

<div style={{padding:"30px"}}>

<h1>Goal Templates</h1>

<table
border="1"
cellPadding="10"
>

<thead>

<tr>

<th>Title</th>

<th>Description</th>

<th>Target</th>

<th>Weightage</th>

</tr>

</thead>

<tbody>

{

templates.map(item=>(

<tr key={item._id}>

<td>{item.title}</td>

<td>{item.description}</td>

<td>{item.target}</td>

<td>{item.weightage}%</td>

</tr>

))

}

</tbody>

</table>

</div>

);

}

export default GoalTemplates;
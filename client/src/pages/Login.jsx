import { useState } from "react";
import axios from "axios";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import LoginIcon from "@mui/icons-material/Login";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
function Login() {

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
const [showPassword,setShowPassword]=useState(false);
  const handleLogin = async(e)=>{

    e.preventDefault();

    try{

      const res = await axios.post(
      "http://localhost:5000/api/auth/login",
      {
        email,
        password
      });

      localStorage.setItem(
  "token",
  res.data.token
);

localStorage.setItem(
  "role",
  res.data.user.role
);


// ROLE BASED REDIRECT
if(res.data.user.role === "Admin"){

  window.location.href="/admin";
}

else if(res.data.user.role === "Manager"){

  window.location.href="/manager";
}

else{

  window.location.href="/dashboard";
}

      console.log(res.data);

    }catch(error){

      alert(error.response.data.message);
    }
  };

  return (

<div
style={{
height:"100vh",
display:"flex",
justifyContent:"center",
alignItems:"center",
background:"linear-gradient(135deg,#0F2027,#203A43,#2C5364)",
fontFamily:"Arial"
}}
>

<div
style={{
display:"flex",
width:"950px",
height:"550px",
background:"rgba(255,255,255,0.12)",
backdropFilter:"blur(20px)",
borderRadius:"25px",
overflow:"hidden",
boxShadow:"0 15px 40px rgba(0,0,0,.35)"
}}
>

{/* LEFT */}

<div
style={{
flex:1,
padding:"50px",
color:"white",
display:"flex",
flexDirection:"column",
justifyContent:"center",
background:"linear-gradient(160deg,#1565C0,#42A5F5)"
}}
>

<TrackChangesIcon
style={{
fontSize:70,
marginBottom:"20px"
}}
/>

<h1
style={{
fontSize:"42px",
marginBottom:"10px"
}}
>

GoalSync

</h1>

<p
style={{
fontSize:"18px",
lineHeight:"32px"
}}
>

Enterprise Goal Setting & Performance Tracking Platform

</p>

<div style={{marginTop:"35px"}}>

<p><CheckCircleIcon/> Goal Management</p>

<p><CheckCircleIcon/> KPI Tracking</p>

<p><CheckCircleIcon/> Quarterly Reviews</p>

<p><CheckCircleIcon/> Analytics Dashboard</p>

<p><CheckCircleIcon/> Manager Approval Workflow</p>

</div>

</div>

{/* RIGHT */}

<div
style={{
flex:1,
background:"white",
padding:"50px",
display:"flex",
flexDirection:"column",
justifyContent:"center"
}}
>

<h2
style={{
marginBottom:"35px",
color:"#1565C0"
}}
>

Login to GoalSync

</h2>

<form onSubmit={handleLogin}>

<div
style={{
display:"flex",
alignItems:"center",
border:"1px solid #ddd",
borderRadius:"12px",
padding:"10px",
marginBottom:"20px"
}}
>

<EmailIcon
style={{
color:"#1565C0",
marginRight:"10px"
}}
/>

<input

type="email"

placeholder="Email"

value={email}

onChange={(e)=>setEmail(e.target.value)}

style={{
border:"none",
outline:"none",
flex:1,
fontSize:"16px"
}}

/>

</div>

<div
style={{
display:"flex",
alignItems:"center",
border:"1px solid #ddd",
borderRadius:"12px",
padding:"10px",
marginBottom:"30px"
}}
>

<LockIcon
style={{
color:"#1565C0",
marginRight:"10px"
}}
/>

<input

type={
showPassword
?
"text"
:
"password"
}

placeholder="Password"

value={password}

onChange={(e)=>setPassword(e.target.value)}

style={{
border:"none",
outline:"none",
flex:1,
fontSize:"16px"
}}

/>

<div
onClick={()=>
setShowPassword(!showPassword)
}
style={{
cursor:"pointer"
}}
>

{

showPassword

?

<VisibilityOffIcon/>

:

<VisibilityIcon/>

}

</div>

</div>

<button

type="submit"

style={{

width:"100%",

padding:"15px",

border:"none",

borderRadius:"12px",

background:"linear-gradient(90deg,#1565C0,#42A5F5)",

color:"white",

fontSize:"18px",

cursor:"pointer",

fontWeight:"bold",

transition:"0.3s"

}}

>

<LoginIcon
style={{
marginRight:"10px",
verticalAlign:"middle"
}}
/>

Login

</button>

</form>

<div
style={{
marginTop:"30px",
textAlign:"center",
color:"#777"
}}
>

GoalSync © 2026

</div>

</div>

</div>

</div>

);
}

export default Login;
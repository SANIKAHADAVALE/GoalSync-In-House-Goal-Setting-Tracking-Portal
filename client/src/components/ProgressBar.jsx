import LinearProgress from "@mui/material/LinearProgress";

function ProgressBar({value}){

return(

<div>

<LinearProgress

variant="determinate"

value={value}

/>

<div
style={{
marginTop:5,
textAlign:"center"
}}
>

{value.toFixed(0)}%

</div>

</div>

);

}

export default ProgressBar;
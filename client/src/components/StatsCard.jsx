import {
Card,
CardContent,
Typography
} from "@mui/material";

function StatsCard({
title,
value,
icon,
color="#1976d2"
}){

return(

<Card
sx={{
borderRadius:4,
boxShadow:5,
background:color,
color:"white",
minWidth:220,
transition:"0.3s",
"&:hover":{
transform:"translateY(-5px)"
}
}}
>

<CardContent>

<div
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center"
}}
>

<div>

<Typography variant="h6">
{title}
</Typography>

<Typography
variant="h3"
fontWeight="bold"
>

{value}

</Typography>

</div>

<div>

{icon}

</div>

</div>

</CardContent>

</Card>

);

}

export default StatsCard;
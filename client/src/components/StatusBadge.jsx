import Chip from "@mui/material/Chip";

function StatusBadge({status}){

let color="warning";

if(status==="Completed"){

color="success";

}

if(status==="On Track"){

color="primary";

}

return(

<Chip

label={status}

color={color}

/>

);

}

export default StatusBadge;
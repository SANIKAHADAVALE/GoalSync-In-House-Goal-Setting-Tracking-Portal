import Sidebar from "./Sidebar";

function DashboardLayout({children}){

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

{children}

</div>

</>

);

}

export default DashboardLayout;
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const notificationRoutes =
require("./routes/notificationRoutes");
const userRoutes = require("./routes/userRoutes");
const sharedGoalRoutes =
require("./routes/sharedGoalRoutes");
const app = express();
const adminRoutes =
require("./routes/adminRoutes");
const reportRoutes =
require("./routes/reportRoutes");
const cycleRoutes=
require("./routes/cycleRoutes");
const path=require("path");
const escalationRoutes=
require("./routes/escalationRoutes");
const goalTemplateRoutes =
require("./routes/goalTemplateRoutes");

require("dotenv").config();

console.log("userRoutes:", userRoutes);
console.log("notificationRoutes:", notificationRoutes);
console.log("sharedGoalRoutes:", sharedGoalRoutes);
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.get("/", (req,res)=>{
   res.send("API Running");
});

app.use("/api/auth",
require("./routes/authRoutes"));

app.use("/api/goals",
require("./routes/goalRoutes"));

app.use("/api/users", userRoutes);
app.use(
"/api/notifications",
notificationRoutes
);

app.use(
"/api/shared-goals",
sharedGoalRoutes
);

app.use(
"/api/admin",
adminRoutes
);

app.use(
"/api/reports",
reportRoutes
);

app.use(
"/api/cycles",
cycleRoutes
);

app.use(

"/uploads",

express.static(

path.join(__dirname,"uploads")

)

);

app.use(
"/api/escalations",
escalationRoutes
);

app.use(
"/api/templates",
goalTemplateRoutes
);


const PORT = 5000;

app.listen(PORT, ()=>{
   console.log(`Server running on ${PORT}`);
});
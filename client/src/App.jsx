import {
BrowserRouter,
Routes,
Route
}
from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import CompletionDashboard
from "./pages/CompletionDashboard";
import EscalationDashboard from "./pages/EscalationDashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import GoalTemplates from "./pages/GoalTemplates";


import AdminDashboard from "./pages/AdminDashboard";
function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
  path="/manager"
  element={<ManagerDashboard />}
/>
<Route
  path="/admin"
  element={<AdminDashboard />}
/>

<Route
path="/completion"
element={<CompletionDashboard/>}
/>

<Route
path="/escalations"
element={<EscalationDashboard/>}
/>

<Route

path="/analytics"

element={<AnalyticsDashboard/>}

/>

<Route
path="/templates"
element={<GoalTemplates />}
/>

      </Routes>

      
    </BrowserRouter>
  );
}

export default App;
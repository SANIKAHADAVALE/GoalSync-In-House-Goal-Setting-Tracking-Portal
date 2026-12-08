import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CreateGoal from "./pages/CreateGoal";
import CompletionDashboard from "./pages/CompletionDashboard";
import EscalationDashboard from "./pages/EscalationDashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import GoalTemplates from "./pages/GoalTemplates";
import SharedGoals from "./pages/SharedGoals";
import UserManagement from "./pages/UserManagement";
import AuditLogs from "./pages/AuditLogs";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} />
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["Employee", "Manager", "Admin"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/manager"
            element={
              <ProtectedRoute allowedRoles={["Manager", "Admin"]}>
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/create-goal"
            element={
              <ProtectedRoute allowedRoles={["Manager", "Admin"]}>
                <CreateGoal />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/audit-logs"
            element={
              <ProtectedRoute allowedRoles={["Admin", "Manager"]}>
                <AuditLogs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/completion"
            element={
              <ProtectedRoute allowedRoles={["Employee", "Manager", "Admin"]}>
                <CompletionDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/escalations"
            element={
              <ProtectedRoute allowedRoles={["Manager", "Admin"]}>
                <EscalationDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={["Employee", "Manager", "Admin"]}>
                <AnalyticsDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/templates"
            element={
              <ProtectedRoute allowedRoles={["Employee", "Manager", "Admin"]}>
                <GoalTemplates />
              </ProtectedRoute>
            }
          />

          <Route
            path="/shared-goals"
            element={
              <ProtectedRoute allowedRoles={["Employee", "Manager", "Admin"]}>
                <SharedGoals />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

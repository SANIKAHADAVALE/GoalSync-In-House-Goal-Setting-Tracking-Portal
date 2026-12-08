import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import DashboardIcon from "@mui/icons-material/Dashboard";
import GroupWorkIcon from "@mui/icons-material/GroupWork";
import ViewListIcon from "@mui/icons-material/ViewList";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import AddTaskIcon from "@mui/icons-material/AddTask";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutlined";
import HistoryIcon from "@mui/icons-material/History";
import LogoutIcon from "@mui/icons-material/Logout";
import CloseIcon from "@mui/icons-material/Close";

function Sidebar({ isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const role = user?.role || localStorage.getItem("role");

  const navByRole = {
    Employee: [
      { to: "/dashboard", label: "My Goals", icon: <DashboardIcon fontSize="small" /> },
      { to: "/shared-goals", label: "Shared Goals", icon: <GroupWorkIcon fontSize="small" /> },
      { to: "/templates", label: "Goal Templates", icon: <ViewListIcon fontSize="small" /> },
      { to: "/completion", label: "Completion", icon: <CheckCircleOutlineIcon fontSize="small" /> },
      { to: "/analytics", label: "My Analytics", icon: <AnalyticsIcon fontSize="small" /> },
    ],
    Manager: [
      { to: "/manager", label: "Team Goals", icon: <DashboardIcon fontSize="small" /> },
      { to: "/create-goal", label: "Assign Goal", icon: <AddTaskIcon fontSize="small" /> },
      { to: "/shared-goals", label: "Shared Goals", icon: <GroupWorkIcon fontSize="small" /> },
      { to: "/templates", label: "Goal Templates", icon: <ViewListIcon fontSize="small" /> },
      { to: "/completion", label: "Completion", icon: <CheckCircleOutlineIcon fontSize="small" /> },
      { to: "/escalations", label: "Escalations", icon: <WarningAmberIcon fontSize="small" /> },
      { to: "/analytics", label: "Analytics", icon: <AnalyticsIcon fontSize="small" /> },
      { to: "/audit-logs", label: "Audit Logs", icon: <HistoryIcon fontSize="small" /> },
    ],
    Admin: [
      { to: "/admin", label: "Admin Console", icon: <DashboardIcon fontSize="small" /> },
      { to: "/users", label: "User & RBAC", icon: <PeopleOutlineIcon fontSize="small" /> },
      { to: "/create-goal", label: "Assign Goal", icon: <AddTaskIcon fontSize="small" /> },
      { to: "/shared-goals", label: "Shared Goals", icon: <GroupWorkIcon fontSize="small" /> },
      { to: "/templates", label: "Goal Templates", icon: <ViewListIcon fontSize="small" /> },
      { to: "/completion", label: "Completion", icon: <CheckCircleOutlineIcon fontSize="small" /> },
      { to: "/escalations", label: "Escalations", icon: <WarningAmberIcon fontSize="small" /> },
      { to: "/analytics", label: "Analytics", icon: <AnalyticsIcon fontSize="small" /> },
      { to: "/audit-logs", label: "Audit Logs", icon: <HistoryIcon fontSize="small" /> },
    ],
  };

  const links = navByRole[role] || navByRole.Employee;

  const roleBadgeColor =
    role === "Admin"
      ? "bg-purple-500/20 text-purple-300 border-purple-400/30"
      : role === "Manager"
      ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
      : "bg-emerald-500/20 text-emerald-300 border-emerald-400/30";

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 flex h-screen w-64 flex-col justify-between border-r border-slate-800 bg-slate-950 text-slate-100 transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col overflow-y-auto px-4 py-5">
          <div className="mb-6 flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
                <TrackChangesIcon fontSize="small" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white">
                  GoalSync
                </span>
                <p className="text-[11px] font-medium text-slate-400">
                  In-House OKR Portal
                </p>
              </div>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              >
                <CloseIcon fontSize="small" />
              </button>
            )}
          </div>

          <div className="mb-3 px-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Navigation
          </div>

          <nav className="space-y-1">
            {links.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <span className={active ? "text-white" : "text-slate-400"}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 p-4">
          {user && (
            <div className="mb-3 rounded-xl bg-slate-900/90 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-white">
                  {user.name}
                </p>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleBadgeColor}`}
                >
                  {user.role}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                {user.email}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogoutIcon fontSize="small" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

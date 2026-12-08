import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { CSVLink } from "react-csv";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PeopleIcon from "@mui/icons-material/People";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import DownloadIcon from "@mui/icons-material/Download";

const COLORS = ["#10b981", "#2563eb", "#f59e0b"];

function AdminDashboard() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const [goalsRes, cyclesRes, usersRes] = await Promise.all([
        axiosClient.get("/goals/all"),
        axiosClient.get("/cycles"),
        axiosClient.get("/users"),
      ]);
      setGoals(Array.isArray(goalsRes.data) ? goalsRes.data : []);
      setCycles(Array.isArray(cyclesRes.data) ? cyclesRes.data : []);
      setUsersCount(Array.isArray(usersRes.data) ? usersRes.data.length : 0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const toggleCycle = async (cycle) => {
    try {
      if (cycle.isOpen) {
        await axiosClient.put(`/cycles/close/${encodeURIComponent(cycle.cycleName)}`);
        toast.info(`${cycle.cycleName} cycle closed`);
      } else {
        await axiosClient.put(`/cycles/open/${encodeURIComponent(cycle.cycleName)}`);
        toast.success(`${cycle.cycleName} cycle opened`);
      }
      fetchAdminData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update cycle");
    }
  };

  const unlockGoal = async (id) => {
    try {
      await axiosClient.put(`/admin/unlock/${id}`);
      toast.success("Goal unlocked successfully");
      fetchAdminData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unlock failed");
    }
  };

  const runEscalation = async () => {
    try {
      const res = await axiosClient.post("/escalations/run");
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Escalation failed");
    }
  };

  const totalGoals = goals.length;
  const approvedGoals = goals.filter((g) => g.approved).length;
  const completedGoals = goals.filter((g) => g.status === "Completed").length;
  const onTrackGoals = goals.filter((g) => g.status === "On Track").length;
  const notStartedGoals = Math.max(0, totalGoals - completedGoals - onTrackGoals);

  const csvData = goals.map((goal) => ({
    Employee: goal.employeeIds?.map((emp) => emp.name).join(", ") || "-",
    Goal: goal.goalTitle,
    ThrustArea: goal.thrustArea,
    Target: goal.target,
    Achievement: goal.achievement,
    Status: goal.status,
    Approved: goal.approved ? "Yes" : "No",
    Locked: goal.locked ? "Yes" : "No",
  }));

  const pieData = [
    { name: "Completed", value: completedGoals },
    { name: "On Track", value: onTrackGoals },
    { name: "Not Started", value: notStartedGoals },
  ];

  const barData = goals.slice(0, 10).map((goal) => ({
    name:
      goal.goalTitle.length > 18
        ? `${goal.goalTitle.slice(0, 18)}…`
        : goal.goalTitle,
    Target: Number(goal.target) || 0,
    Achievement: Number(goal.achievement) || 0,
  }));

  return (
    <DashboardLayout
      title="Administrator Console"
      subtitle="Govern goal cycles, manage users, unlock goals, and run escalations."
      actions={
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={runEscalation}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <WarningAmberIcon fontSize="small" />
            Run Escalations
          </button>
          <CSVLink
            data={csvData}
            filename="GoalSync_Org_Report.csv"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <DownloadIcon fontSize="small" />
            Export CSV
          </CSVLink>
        </div>
      }
    >
      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Goals"
          value={totalGoals}
          icon={<AssignmentIcon />}
          color="blue"
        />
        <StatsCard
          title="Approved"
          value={approvedGoals}
          icon={<CheckCircleIcon />}
          color="green"
        />
        <StatsCard
          title="Completed"
          value={completedGoals}
          icon={<TaskAltIcon />}
          color="purple"
        />
        <div
          onClick={() => navigate("/users")}
          className="cursor-pointer"
          title="Open User & RBAC Management"
        >
          <StatsCard
            title="Registered Users"
            value={usersCount}
            subtitle="Click to manage roles"
            icon={<PeopleIcon />}
            color="amber"
          />
        </div>
      </div>

      {/* CYCLE CONTROL BAR */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Goal Cycle Governance
            </h2>
            <p className="text-xs text-slate-500">
              Open or close organization goal-setting and quarterly review cycles.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {cycles.map((cycle) => (
            <button
              key={cycle.cycleName}
              type="button"
              onClick={() => toggleCycle(cycle)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                cycle.isOpen
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-xs"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  cycle.isOpen ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {cycle.cycleName}
              <span className="text-[10px] uppercase opacity-75">
                ({cycle.isOpen ? "Open" : "Closed"})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* CHARTS */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold text-slate-800">
            Goal Status Distribution
          </h2>
          <ResponsiveContainer width="100%" height={290}>
            <PieChart>
              <Pie data={pieData} dataKey="value" outerRadius={100} label>
                {pieData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-3">
          <h2 className="mb-3 text-sm font-bold text-slate-800">
            Target vs Achievement (Recent Goals)
          </h2>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Target" fill="#2563eb" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Achievement" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ALL GOALS TABLE */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            Organization Goals Overview ({totalGoals})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Goal</th>
                <th className="px-4 py-3.5">Target</th>
                <th className="px-4 py-3.5">Achievement</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Approved</th>
                <th className="px-4 py-3.5">Locked</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-500">
                    Loading goals...
                  </td>
                </tr>
              ) : goals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-500">
                    No goals recorded yet.
                  </td>
                </tr>
              ) : (
                goals.map((goal) => (
                  <tr key={goal._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {goal.employeeIds?.length > 0
                        ? goal.employeeIds.map((emp) => emp.name).join(", ")
                        : "Unassigned"}
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-900">
                      {goal.goalTitle}
                    </td>
                    <td className="px-4 py-4 text-slate-700">{goal.target}</td>
                    <td className="px-4 py-4 text-slate-700">
                      {goal.achievement}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={goal.status} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge
                        status={goal.approved ? "Approved" : "Pending Review"}
                      />
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                      {goal.locked ? "Yes" : "No"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {goal.locked ? (
                        <button
                          type="button"
                          onClick={() => unlockGoal(goal._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          <LockOpenIcon sx={{ fontSize: 14 }} />
                          Unlock
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Unlocked</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;

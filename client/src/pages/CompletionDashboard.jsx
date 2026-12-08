import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";

import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PeopleIcon from "@mui/icons-material/People";

const COLORS = ["#10b981", "#f43f5e"];

function CompletionDashboard() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosClient.get("/reports/completion");
        setRows(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Unable to load completion report"
        );
        setRows([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const completed = rows.filter((r) => r.completed === "Completed").length;
  const pending = rows.length - completed;
  const employees = new Set(rows.map((r) => r.email)).size;

  const pieData = [
    { name: "Completed / Checked In", value: completed },
    { name: "Pending", value: pending },
  ];

  const filteredRows = rows.filter((row) => {
    const employee = (row.employee || "").toLowerCase();
    const goal = (row.goal || "").toLowerCase();
    return (
      employee.includes(search.toLowerCase()) ||
      goal.includes(search.toLowerCase())
    );
  });

  return (
    <DashboardLayout
      title="Check-In Completion Dashboard"
      subtitle="Monitor goal completion and quarterly check-in compliance."
      actions={
        <input
          type="text"
          placeholder="Search employee or goal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-56 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-blue-600"
        />
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          title="Employees Covered"
          value={employees}
          icon={<PeopleIcon />}
          color="blue"
        />
        <StatsCard
          title="Completed / Checked In"
          value={completed}
          icon={<AssignmentTurnedInIcon />}
          color="green"
        />
        <StatsCard
          title="Pending Check-In"
          value={pending}
          icon={<PendingActionsIcon />}
          color="amber"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h2 className="mb-3 text-sm font-bold text-slate-800">
          Completion Distribution
        </h2>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={pieData} dataKey="value" outerRadius={100} label>
              {pieData.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Goal</th>
                <th className="px-4 py-3.5">Quarter</th>
                <th className="px-4 py-3.5">Check-Ins</th>
                <th className="px-5 py-3.5">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    Loading completion data...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    No completion records found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {row.employee || "-"}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {row.email || "-"}
                    </td>
                    <td className="px-4 py-4 text-slate-800">
                      {row.goal || "-"}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {row.quarter || "-"}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {row.checkInCount ?? 0}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge
                        status={
                          row.completed === "Completed"
                            ? "Completed"
                            : "Pending Review"
                        }
                      />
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

export default CompletionDashboard;

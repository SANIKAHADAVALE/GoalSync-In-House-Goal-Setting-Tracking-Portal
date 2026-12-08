import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AssignmentLateIcon from "@mui/icons-material/AssignmentLate";
import ErrorIcon from "@mui/icons-material/Error";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";

function EscalationDashboard() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("All");

  const fetchEscalations = async () => {
    try {
      const res = await axiosClient.get("/escalations");
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load escalations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEscalations();
  }, []);

  const runEscalations = async () => {
    try {
      const res = await axiosClient.post("/escalations/run");
      toast.success(res.data.message);
      fetchEscalations();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to run escalation");
    }
  };

  const resolveEscalation = async (id) => {
    try {
      await axiosClient.put(`/escalations/resolve/${id}`);
      toast.success("Escalation resolved");
      fetchEscalations();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resolve");
    }
  };

  const filtered = rows.filter((item) => {
    const userName = item.userId?.name?.toLowerCase() || "";
    const reason = item.reason?.toLowerCase() || "";
    const matchesSearch =
      userName.includes(search.toLowerCase()) ||
      reason.includes(search.toLowerCase());
    const matchesLevel = levelFilter === "All" || item.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  return (
    <DashboardLayout
      title="Escalation Center"
      subtitle="Track overdue or pending goal approvals and resolve bottlenecks."
      actions={
        user?.role === "Admin" && (
          <button
            type="button"
            onClick={runEscalations}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <WarningAmberIcon fontSize="small" />
            Run Escalation Scan
          </button>
        )
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Escalations"
          value={rows.length}
          icon={<AssignmentLateIcon />}
          color="blue"
        />
        <StatsCard
          title="High Priority"
          value={rows.filter((r) => r.level === "High").length}
          icon={<WarningAmberIcon />}
          color="rose"
        />
        <StatsCard
          title="Medium Priority"
          value={rows.filter((r) => r.level === "Medium").length}
          icon={<ErrorIcon />}
          color="amber"
        />
        <StatsCard
          title="Resolved"
          value={rows.filter((r) => r.status === "Resolved").length}
          icon={<CheckCircleOutlineIcon />}
          color="green"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <input
            type="text"
            placeholder="Search employee or escalation reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 sm:w-72"
          />
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="All">All Levels</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Goal</th>
                <th className="px-4 py-3.5">Reason</th>
                <th className="px-4 py-3.5">Level</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    Loading escalations...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    No escalations found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {item.userId?.name || "Unassigned"}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {item.goalId?.goalTitle || "-"}
                    </td>
                    <td className="px-4 py-4 text-slate-600">{item.reason}</td>
                    <td className="px-4 py-4">
                      <StatusBadge status={item.level || "Medium"} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={item.status || "Open"} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {item.status !== "Resolved" ? (
                        <button
                          type="button"
                          onClick={() => resolveEscalation(item._id)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Mark Resolved
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Resolved</span>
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

export default EscalationDashboard;

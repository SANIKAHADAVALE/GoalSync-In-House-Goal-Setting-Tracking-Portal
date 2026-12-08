import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";
import ProgressBar from "../components/ProgressBar";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import TaskAltIcon from "@mui/icons-material/TaskAlt";

const COLORS = ["#10b981", "#2563eb", "#f59e0b"];

function AnalyticsDashboard() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axiosClient.get("/reports/analytics");
        setData(res.data || {});
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const total = data.totalGoals || 0;
  const completedRate = total > 0 ? ((data.completedGoals || 0) / total) * 100 : 0;
  const approvedRate = total > 0 ? ((data.approvedGoals || 0) / total) * 100 : 0;

  const statusData = [
    { name: "Completed", value: data.completedGoals || 0 },
    { name: "On Track", value: data.onTrackGoals || 0 },
    { name: "Not Started", value: data.notStartedGoals || 0 },
  ];

  const quarterData = [
    { name: "Q1", Goals: data.q1 || 0 },
    { name: "Q2", Goals: data.q2 || 0 },
    { name: "Q3", Goals: data.q3 || 0 },
    { name: "Q4", Goals: data.q4 || 0 },
  ];

  return (
    <DashboardLayout
      title="Performance Analytics"
      subtitle="Real-time metrics across status, approvals, and quarterly cadence."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Goals"
          value={data.totalGoals || 0}
          icon={<AssignmentIcon />}
          color="blue"
        />
        <StatsCard
          title="Approved Goals"
          value={data.approvedGoals || 0}
          icon={<CheckCircleIcon />}
          color="green"
        />
        <StatsCard
          title="Pending Approval"
          value={data.pendingGoals || 0}
          icon={<PendingIcon />}
          color="amber"
        />
        <StatsCard
          title="Completed Goals"
          value={data.completedGoals || 0}
          icon={<TaskAltIcon />}
          color="purple"
        />
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading analytics...
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-slate-800">
                Goal Status Distribution
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" outerRadius={105} label>
                    {statusData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-slate-800">
                Goals by Quarter
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={quarterData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="Goals" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-800">
                <span>Goal Completion Rate</span>
                <span>
                  {data.completedGoals || 0} / {total}
                </span>
              </div>
              <ProgressBar value={completedRate} />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-800">
                <span>Manager Approval Rate</span>
                <span>
                  {data.approvedGoals || 0} / {total}
                </span>
              </div>
              <ProgressBar value={approvedRate} />
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default AnalyticsDashboard;

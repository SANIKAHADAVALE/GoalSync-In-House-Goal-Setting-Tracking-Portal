import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import StatusBadge from "../components/StatusBadge";
import ProgressBar, { calculateGoalProgress } from "../components/ProgressBar";
import Modal from "../components/Modal";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import DownloadIcon from "@mui/icons-material/Download";
import AddIcon from "@mui/icons-material/Add";

const COLORS = ["#10b981", "#f59e0b", "#2563eb"];

function ManagerDashboard() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [quarterFilter, setQuarterFilter] = useState("All");

  // Modals
  const [editModalGoal, setEditModalGoal] = useState(null);
  const [editPayload, setEditPayload] = useState({ target: "", weightage: "", priority: "Medium" });

  const [feedbackModal, setFeedbackModal] = useState(null); // { goal, mode: "comment" | "reject" }
  const [commentText, setCommentText] = useState("");

  const fetchGoals = async () => {
    try {
      const res = await axiosClient.get("/goals/all");
      setGoals(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch team goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const downloadReport = async () => {
    try {
      const response = await axiosClient.get("/reports/achievement", {
        responseType: "blob",
      });
      const file = new Blob([response.data]);
      const fileURL = window.URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", "AchievementReport.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Report downloaded");
    } catch {
      toast.error("Unable to download report");
    }
  };

  const approveGoal = async (id) => {
    try {
      const res = await axiosClient.put(`/goals/approve/${id}`, {});
      toast.success(res.data.message || "Goal approved");
      fetchGoals();
    } catch (error) {
      toast.error(error.response?.data?.message || "Approval failed");
    }
  };

  const openEditModal = (goal) => {
    setEditModalGoal(goal);
    setEditPayload({
      target: String(goal.target),
      weightage: String(goal.weightage),
      priority: goal.priority || "Medium",
    });
  };

  const handleManagerEdit = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put(`/goals/manager-edit/${editModalGoal._id}`, editPayload);
      toast.success("Goal updated");
      setEditModalGoal(null);
      fetchGoals();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const openFeedbackModal = (goal, mode) => {
    setFeedbackModal({ goal, mode });
    setCommentText(goal.managerComment || "");
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      if (feedbackModal.mode === "reject") {
        await axiosClient.put(`/goals/reject/${feedbackModal.goal._id}`, {
          managerComment: commentText,
        });
        toast.info("Goal returned to employee for revision");
      } else {
        await axiosClient.put(`/goals/comment/${feedbackModal.goal._id}`, {
          managerComment: commentText,
        });
        toast.success("Comment saved");
      }
      setFeedbackModal(null);
      fetchGoals();
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    }
  };

  const approvedCount = goals.filter((g) => g.approved).length;
  const pendingCount = goals.filter((g) => !g.approved).length;
  const completedCount = goals.filter((g) => g.status === "Completed").length;

  const pieData = [
    { name: "Approved", value: approvedCount },
    { name: "Pending", value: pendingCount },
    { name: "Completed", value: completedCount },
  ];

  const barData = [
    { name: "Approved", Goals: approvedCount },
    { name: "Pending", Goals: pendingCount },
    { name: "Completed", Goals: completedCount },
  ];

  const filteredGoals = goals.filter((goal) => {
    const employeeNames =
      goal.employeeIds?.map((emp) => emp.name).join(", ").toLowerCase() || "";
    const title = (goal.goalTitle || "").toLowerCase();
    const matchesSearch =
      employeeNames.includes(search.toLowerCase()) ||
      title.includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || goal.status === statusFilter;
    const matchesPriority =
      priorityFilter === "All" || goal.priority === priorityFilter;
    const matchesQuarter =
      quarterFilter === "All" || goal.quarter === quarterFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesQuarter;
  });

  return (
    <DashboardLayout
      title="Manager Team Workspace"
      subtitle="Review submitted goals, calibrate targets, and track team check-ins."
      actions={
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => navigate("/create-goal")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <AddIcon fontSize="small" />
            Assign Goal
          </button>
          <button
            type="button"
            onClick={downloadReport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <DownloadIcon fontSize="small" />
            Export CSV
          </button>
        </div>
      }
    >
      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Team Goals"
          value={goals.length}
          icon={<AssignmentIcon />}
          color="blue"
        />
        <StatsCard
          title="Approved"
          value={approvedCount}
          icon={<CheckCircleIcon />}
          color="green"
        />
        <StatsCard
          title="Pending Approval"
          value={pendingCount}
          icon={<PendingIcon />}
          color="amber"
        />
        <StatsCard
          title="Completed"
          value={completedCount}
          icon={<TaskAltIcon />}
          color="purple"
        />
      </div>

      {/* CHARTS */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-sm font-bold text-slate-800">
            Goal Approval & Completion Split
          </h2>
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie data={pieData} dataKey="value" outerRadius={95} label>
                {pieData.map((_, idx) => (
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
            Team Goals Overview
          </h2>
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="Goals" fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* FILTERS & TABLE */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <input
            type="text"
            placeholder="Search employee or goal title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 sm:w-72"
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="On Track">On Track</option>
              <option value="Completed">Completed</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select
              value={quarterFilter}
              onChange={(e) => setQuarterFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="All">All Quarters</option>
              <option value="Q1">Q1</option>
              <option value="Q2">Q2</option>
              <option value="Q3">Q3</option>
              <option value="Q4">Q4</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Goal</th>
                <th className="px-4 py-3.5">Progress</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Approval</th>
                <th className="px-4 py-3.5">Check-Ins</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                    Loading team goals...
                  </td>
                </tr>
              ) : filteredGoals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                    No team goals match the current filters.
                  </td>
                </tr>
              ) : (
                filteredGoals.map((goal) => (
                  <tr key={goal._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 text-xs font-semibold text-slate-800">
                      {goal.employeeIds?.length > 0
                        ? goal.employeeIds.map((e) => e.name).join(", ")
                        : "Unassigned"}
                    </td>
                    <td className="max-w-xs px-4 py-4">
                      <p className="font-semibold text-slate-900">
                        {goal.goalTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        Target: {goal.target} · Achieved: {goal.achievement} ·{" "}
                        {goal.weightage}% · {goal.quarter} · {goal.priority}
                      </p>
                      {goal.managerComment && (
                        <p className="mt-1 text-xs text-blue-700">
                          Note: {goal.managerComment}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <ProgressBar value={calculateGoalProgress(goal)} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={goal.status} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge
                        status={
                          goal.approved
                            ? "Approved"
                            : goal.submitted
                            ? "Pending Review"
                            : "Draft"
                        }
                      />
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {goal.checkIns?.length > 0 ? (
                        <div className="space-y-1">
                          {goal.checkIns.slice(-2).map((ci, i) => (
                            <div
                              key={i}
                              className="rounded-md bg-slate-100 px-2 py-1"
                            >
                              <strong>{ci.quarter}</strong> ({ci.progress}%):{" "}
                              {ci.comment || "-"}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {!goal.approved && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(goal)}
                              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={!goal.submitted}
                              onClick={() => approveGoal(goal._id)}
                              title={
                                goal.submitted
                                  ? "Approve & lock goal"
                                  : "Employee must submit goal first"
                              }
                              className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openFeedbackModal(goal, "reject")}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openFeedbackModal(goal, "comment")}
                          className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Comment
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MANAGER EDIT MODAL */}
      <Modal
        isOpen={Boolean(editModalGoal)}
        onClose={() => setEditModalGoal(null)}
        title="Calibrate Goal Target & Weightage"
        subtitle={editModalGoal?.goalTitle}
      >
        <form onSubmit={handleManagerEdit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Target
            </label>
            <input
              type="text"
              required
              value={editPayload.target}
              onChange={(e) =>
                setEditPayload({ ...editPayload, target: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Weightage (%)
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                value={editPayload.weightage}
                onChange={(e) =>
                  setEditPayload({ ...editPayload, weightage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Priority
              </label>
              <select
                value={editPayload.priority}
                onChange={(e) =>
                  setEditPayload({ ...editPayload, priority: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditModalGoal(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Calibration
            </button>
          </div>
        </form>
      </Modal>

      {/* COMMENT / REJECT MODAL */}
      <Modal
        isOpen={Boolean(feedbackModal)}
        onClose={() => setFeedbackModal(null)}
        title={
          feedbackModal?.mode === "reject"
            ? "Request Revision"
            : "Add Manager Comment"
        }
        subtitle={feedbackModal?.goal?.goalTitle}
      >
        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {feedbackModal?.mode === "reject"
                ? "Reason for Returning Goal *"
                : "Manager Feedback *"}
            </label>
            <textarea
              rows={4}
              required
              placeholder="Write clear, actionable feedback..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFeedbackModal(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ${
                feedbackModal?.mode === "reject"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {feedbackModal?.mode === "reject"
                ? "Return for Revision"
                : "Post Comment"}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

export default ManagerDashboard;

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import axiosClient, { API_BASE_URL } from "../api/axiosClient";
import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";
import StatusBadge from "../components/StatusBadge";
import ProgressBar, { calculateGoalProgress } from "../components/ProgressBar";
import Modal from "../components/Modal";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import ScaleIcon from "@mui/icons-material/Scale";
import AddIcon from "@mui/icons-material/Add";
import SendIcon from "@mui/icons-material/Send";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import VisibilityIcon from "@mui/icons-material/Visibility";

const EMPTY_FORM = {
  thrustArea: "",
  goalTitle: "",
  description: "",
  uomType: "Min",
  target: "",
  weightage: "",
  priority: "Medium",
  dueDate: "",
  quarter: "Q1",
};

function Dashboard() {
  const [searchParams] = useSearchParams();
  const [goals, setGoals] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Edit Goal Modal State
  const [editingGoal, setEditingGoal] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  // Progress & Check-In Modal State
  const [progressGoal, setProgressGoal] = useState(null);
  const [progressForm, setProgressForm] = useState({
    achievement: "",
    status: "On Track",
    quarter: "Q1",
    progress: "0",
    comment: "",
  });

  const fetchData = async () => {
    try {
      const [goalsRes, tplRes] = await Promise.all([
        axiosClient.get("/goals/my-goals"),
        axiosClient.get("/templates"),
      ]);
      setGoals(Array.isArray(goalsRes.data) ? goalsRes.data : []);
      setTemplates(Array.isArray(tplRes.data) ? tplRes.data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Pre-fill template if linked from /templates?template=<id>
  useEffect(() => {
    const tplId = searchParams.get("template");
    if (tplId && templates.length > 0) {
      const tpl = templates.find((t) => t._id === tplId);
      if (tpl) {
        setSelectedTemplate(tpl._id);
        setFormData((prev) => ({
          ...prev,
          thrustArea: tpl.thrustArea,
          goalTitle: tpl.title,
          description: tpl.description,
          uomType: tpl.uomType || "Max",
          target: String(tpl.target),
          weightage: String(tpl.weightage),
          priority: tpl.priority || "Medium",
        }));
        setShowCreateForm(true);
      }
    }
  }, [searchParams, templates]);

  const totalWeightage = goals.reduce(
    (sum, g) => sum + Number(g.weightage || 0),
    0
  );
  const remainingWeightage = Math.max(0, 100 - totalWeightage);

  const handleTemplateSelect = (templateId) => {
    setSelectedTemplate(templateId);
    const tpl = templates.find((t) => t._id === templateId);
    if (!tpl) return;
    setFormData((prev) => ({
      ...prev,
      thrustArea: tpl.thrustArea,
      goalTitle: tpl.title,
      description: tpl.description,
      uomType: tpl.uomType || "Max",
      target: String(tpl.target),
      weightage: String(tpl.weightage),
      priority: tpl.priority || "Medium",
    }));
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post("/goals/create", formData);
      toast.success("Goal created successfully");
      setFormData(EMPTY_FORM);
      setSelectedTemplate("");
      setShowCreateForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error creating goal");
    }
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setEditForm({
      thrustArea: goal.thrustArea || "",
      goalTitle: goal.goalTitle || "",
      description: goal.description || "",
      uomType: goal.uomType || "Min",
      target: goal.target || "",
      weightage: String(goal.weightage || ""),
      priority: goal.priority || "Medium",
      dueDate: goal.dueDate ? goal.dueDate.slice(0, 10) : "",
      quarter: goal.quarter || "Q1",
    });
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put(`/goals/edit/${editingGoal._id}`, editForm);
      toast.success("Goal updated successfully");
      setEditingGoal(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update goal");
    }
  };

  const handleDeleteGoal = async (goal) => {
    if (!window.confirm(`Delete goal "${goal.goalTitle}"?`)) return;
    try {
      await axiosClient.delete(`/goals/${goal._id}`);
      toast.success("Goal deleted");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete goal");
    }
  };

  const handleSubmitGoal = async (id) => {
    try {
      await axiosClient.put(`/goals/submit/${id}`);
      toast.success("Goal submitted for manager approval");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Submission failed");
    }
  };

  const openProgressModal = (goal) => {
    setProgressGoal(goal);
    setProgressForm({
      achievement: goal.achievement || "0",
      status: goal.status || "On Track",
      quarter: goal.quarter || "Q1",
      progress: String(Math.round(calculateGoalProgress(goal))),
      comment: "",
    });
  };

  const handleProgressSave = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put(`/goals/update/${progressGoal._id}`, {
        achievement: progressForm.achievement,
        status: progressForm.status,
      });

      if (progressForm.comment.trim() || progressForm.progress !== "") {
        await axiosClient.put(`/goals/checkin/${progressGoal._id}`, {
          quarter: progressForm.quarter,
          progress: Number(progressForm.progress),
          comment: progressForm.comment,
        });
      }

      toast.success("Progress and check-in saved");
      setProgressGoal(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update progress");
    }
  };

  const uploadEvidence = async (id, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const payload = new FormData();
    payload.append("file", file);

    try {
      await axiosClient.put(`/goals/upload/${id}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Evidence uploaded");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    }
  };

  const getApprovalLabel = (goal) => {
    if (goal.approved) return "Approved";
    if (goal.rejected) return "Needs Revision";
    if (goal.submitted) return "Pending Review";
    return "Draft";
  };

  const filteredGoals = goals.filter((goal) => {
    const matchesSearch =
      goal.goalTitle.toLowerCase().includes(search.toLowerCase()) ||
      goal.thrustArea.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || goal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout
      title="My Goals Workspace"
      subtitle="Set quarterly objectives, submit for approval, and log check-ins."
      actions={
        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:text-sm"
        >
          <AddIcon fontSize="small" />
          {showCreateForm ? "Close Form" : "New Goal"}
        </button>
      }
    >
      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="My Goals"
          value={`${goals.length} / 8`}
          subtitle="Maximum 8 goals per cycle"
          icon={<AssignmentIcon />}
          color="blue"
        />
        <StatsCard
          title="Approved Goals"
          value={goals.filter((g) => g.approved).length}
          subtitle={`${goals.filter((g) => g.submitted && !g.approved).length} pending review`}
          icon={<CheckCircleIcon />}
          color="green"
        />
        <StatsCard
          title="Weightage Allocated"
          value={`${totalWeightage}%`}
          subtitle={`${remainingWeightage}% remaining`}
          icon={<ScaleIcon />}
          color="purple"
        />
        <StatsCard
          title="Completed"
          value={goals.filter((g) => g.status === "Completed").length}
          subtitle={`${goals.filter((g) => g.status === "On Track").length} on track`}
          icon={<PendingIcon />}
          color="amber"
        />
      </div>

      {/* CREATE GOAL PANEL */}
      {showCreateForm && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Create New Goal
              </h2>
              <p className="text-xs text-slate-500">
                Remaining weightage available: {remainingWeightage}%
              </p>
            </div>
            <select
              value={selectedTemplate}
              onChange={(e) => handleTemplateSelect(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="">Load from Goal Template (Optional)</option>
              {templates.map((tpl) => (
                <option key={tpl._id} value={tpl._id}>
                  {tpl.title} ({tpl.weightage}%)
                </option>
              ))}
            </select>
          </div>

          <form
            onSubmit={handleCreateGoal}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thrust Area *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Engineering Quality"
                value={formData.thrustArea}
                onChange={(e) =>
                  setFormData({ ...formData, thrustArea: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Goal Title * (min 5 chars)
              </label>
              <input
                type="text"
                required
                minLength={5}
                placeholder="e.g., Improve API response time by 30%"
                value={formData.goalTitle}
                onChange={(e) =>
                  setFormData({ ...formData, goalTitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Description * (min 10 chars)
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Describe measurable milestones and deliverables..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                UOM Type
              </label>
              <select
                value={formData.uomType}
                onChange={(e) =>
                  setFormData({ ...formData, uomType: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              >
                <option value="Min">Min</option>
                <option value="Max">Max</option>
                <option value="Timeline">Timeline</option>
                <option value="Zero">Zero</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Target *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., 100"
                value={formData.target}
                onChange={(e) =>
                  setFormData({ ...formData, target: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Weightage (%) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                placeholder="e.g., 25"
                value={formData.weightage}
                onChange={(e) =>
                  setFormData({ ...formData, weightage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Quarter
                </label>
                <select
                  value={formData.quarter}
                  onChange={(e) =>
                    setFormData({ ...formData, quarter: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
                >
                  <option value="Q1">Q1</option>
                  <option value="Q2">Q2</option>
                  <option value="Q3">Q3</option>
                  <option value="Q4">Q4</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Save Goal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* GOALS TABLE */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-slate-900">
            My Objectives ({filteredGoals.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Search goals..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="On Track">On Track</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Goal</th>
                <th className="px-4 py-3.5">Target / Achieved</th>
                <th className="px-4 py-3.5">Progress</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Workflow</th>
                <th className="px-4 py-3.5">Meta</th>
                <th className="px-4 py-3.5">Evidence</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-500">
                    Loading goals...
                  </td>
                </tr>
              ) : filteredGoals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-500">
                    No goals match your filters. Click "New Goal" to create one.
                  </td>
                </tr>
              ) : (
                filteredGoals.map((goal) => {
                  const progress = calculateGoalProgress(goal);
                  const approvalLabel = getApprovalLabel(goal);
                  return (
                    <tr key={goal._id} className="hover:bg-slate-50/70">
                      <td className="max-w-xs px-5 py-4">
                        <span className="text-[11px] font-semibold text-blue-600">
                          {goal.thrustArea}
                        </span>
                        <p className="font-semibold text-slate-900">
                          {goal.goalTitle}
                        </p>
                        {goal.managerComment && (
                          <p className="mt-1 rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-800">
                            Manager: {goal.managerComment}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                        <span className="font-semibold">{goal.achievement}</span>{" "}
                        / {goal.target}
                        <p className="text-xs text-slate-400">
                          UOM: {goal.uomType}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <ProgressBar value={progress} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={goal.status} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={approvalLabel} />
                      </td>
                      <td className="px-4 py-4 text-xs whitespace-nowrap text-slate-600">
                        <p>
                          <strong>{goal.weightage}%</strong> · {goal.quarter}
                        </p>
                        <p>
                          Due:{" "}
                          {goal.dueDate
                            ? new Date(goal.dueDate).toLocaleDateString()
                            : "-"}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50">
                          <UploadFileIcon sx={{ fontSize: 14 }} />
                          Upload
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => uploadEvidence(goal._id, e)}
                          />
                        </label>
                        {goal.evidenceName && (
                          <a
                            href={`${API_BASE_URL}/${goal.evidence}`}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 flex items-center gap-1 font-medium text-blue-600 hover:underline"
                          >
                            <VisibilityIcon sx={{ fontSize: 13 }} />
                            {goal.evidenceName}
                          </a>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openProgressModal(goal)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            <TrendingUpIcon sx={{ fontSize: 14 }} />
                            Progress
                          </button>

                          {!goal.submitted && !goal.approved && (
                            <button
                              type="button"
                              onClick={() => handleSubmitGoal(goal._id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <SendIcon sx={{ fontSize: 13 }} />
                              Submit
                            </button>
                          )}

                          {!goal.locked && !goal.approved && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(goal)}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                                title="Edit goal"
                              >
                                <EditOutlinedIcon sx={{ fontSize: 16 }} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGoal(goal)}
                                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                                title="Delete goal"
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT GOAL MODAL */}
      <Modal
        isOpen={Boolean(editingGoal)}
        onClose={() => setEditingGoal(null)}
        title="Edit Goal Definition"
        subtitle="Update target, weightage, or timeline before approval."
      >
        <form onSubmit={handleEditSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Goal Title
            </label>
            <input
              type="text"
              required
              minLength={5}
              value={editForm.goalTitle}
              onChange={(e) =>
                setEditForm({ ...editForm, goalTitle: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={editForm.description}
              onChange={(e) =>
                setEditForm({ ...editForm, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Target
              </label>
              <input
                type="text"
                required
                value={editForm.target}
                onChange={(e) =>
                  setEditForm({ ...editForm, target: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Weightage (%)
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                value={editForm.weightage}
                onChange={(e) =>
                  setEditForm({ ...editForm, weightage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Priority
              </label>
              <select
                value={editForm.priority}
                onChange={(e) =>
                  setEditForm({ ...editForm, priority: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Quarter
              </label>
              <select
                value={editForm.quarter}
                onChange={(e) =>
                  setEditForm({ ...editForm, quarter: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Q1">Q1</option>
                <option value="Q2">Q2</option>
                <option value="Q3">Q3</option>
                <option value="Q4">Q4</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Due Date
              </label>
              <input
                type="date"
                required
                value={editForm.dueDate}
                onChange={(e) =>
                  setEditForm({ ...editForm, dueDate: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingGoal(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* UPDATE PROGRESS & CHECK-IN MODAL */}
      <Modal
        isOpen={Boolean(progressGoal)}
        onClose={() => setProgressGoal(null)}
        title="Update Achievement & Check-In"
        subtitle={progressGoal?.goalTitle}
      >
        <form onSubmit={handleProgressSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Achievement (Target: {progressGoal?.target})
              </label>
              <input
                type="text"
                required
                value={progressForm.achievement}
                onChange={(e) =>
                  setProgressForm({
                    ...progressForm,
                    achievement: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={progressForm.status}
                onChange={(e) =>
                  setProgressForm({ ...progressForm, status: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Not Started">Not Started</option>
                <option value="On Track">On Track</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Check-In Quarter
              </label>
              <select
                value={progressForm.quarter}
                onChange={(e) =>
                  setProgressForm({ ...progressForm, quarter: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Q1">Q1</option>
                <option value="Q2">Q2</option>
                <option value="Q3">Q3</option>
                <option value="Q4">Q4</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Check-In Progress (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={progressForm.progress}
                onChange={(e) =>
                  setProgressForm({ ...progressForm, progress: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Check-In Notes
            </label>
            <textarea
              rows={3}
              placeholder="Summarize key wins, blockers, or next steps..."
              value={progressForm.comment}
              onChange={(e) =>
                setProgressForm({ ...progressForm, comment: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {progressGoal?.checkIns?.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="mb-2 text-xs font-semibold text-slate-700">
                Previous Check-Ins ({progressGoal.checkIns.length})
              </p>
              <div className="max-h-32 space-y-1.5 overflow-y-auto text-xs">
                {progressGoal.checkIns.map((ci, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  >
                    <span className="font-semibold text-blue-600">
                      {ci.quarter}
                    </span>{" "}
                    · {ci.progress}% — {ci.comment || "No comment"}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProgressGoal(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

export default Dashboard;

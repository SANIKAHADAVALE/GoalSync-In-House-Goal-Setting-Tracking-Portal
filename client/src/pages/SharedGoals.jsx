import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import SharedGoalCard from "../components/SharedGoalCard";
import Modal from "../components/Modal";
import AddIcon from "@mui/icons-material/Add";

function SharedGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [formData, setFormData] = useState({
    goalTitle: "",
    description: "",
    thrustArea: "",
    uomType: "Max",
    target: "",
    weightage: "20",
    employees: [],
  });

  const [updatingGoal, setUpdatingGoal] = useState(null);
  const [updateForm, setUpdateForm] = useState({ achievement: "0", status: "On Track" });

  const fetchAll = async () => {
    try {
      const [goalsRes, empRes] = await Promise.all([
        axiosClient.get("/shared-goals/my"),
        axiosClient.get("/users/employees"),
      ]);
      setGoals(Array.isArray(goalsRes.data) ? goalsRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load shared goals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const toggleEmployee = (id) => {
    setFormData((prev) => ({
      ...prev,
      employees: prev.employees.includes(id)
        ? prev.employees.filter((e) => e !== id)
        : [...prev.employees, id],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post("/shared-goals/create", formData);
      toast.success("Shared goal created");
      setFormData({
        goalTitle: "",
        description: "",
        thrustArea: "",
        uomType: "Max",
        target: "",
        weightage: "20",
        employees: [],
      });
      setShowCreate(false);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Creation failed");
    }
  };

  const openUpdate = (goal) => {
    setUpdatingGoal(goal);
    setUpdateForm({
      achievement: goal.achievement || "0",
      status: goal.status || "On Track",
    });
  };

  const handleUpdateSave = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.put(`/shared-goals/update/${updatingGoal._id}`, updateForm);
      toast.success("Shared goal progress updated");
      setUpdatingGoal(null);
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this shared goal?")) return;
    try {
      await axiosClient.delete(`/shared-goals/${id}`);
      toast.success("Shared goal deleted");
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  return (
    <DashboardLayout
      title="Shared Cross-Team Goals"
      subtitle="Collaborate on shared objectives across multiple team members."
      actions={
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <AddIcon fontSize="small" />
          New Shared Goal
        </button>
      }
    >
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading shared goals...
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No shared goals yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create a shared goal to collaborate with teammates on a joint KPI.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <SharedGoalCard
              key={goal._id}
              goal={goal}
              currentUserId={user?.id}
              currentUserRole={user?.role}
              onUpdate={openUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Shared Goal"
        subtitle="Collaborate with colleagues toward a common objective."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thrust Area *
              </label>
              <input
                type="text"
                required
                value={formData.thrustArea}
                onChange={(e) =>
                  setFormData({ ...formData, thrustArea: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Goal Title *
              </label>
              <input
                type="text"
                required
                value={formData.goalTitle}
                onChange={(e) =>
                  setFormData({ ...formData, goalTitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                UOM Type
              </label>
              <select
                value={formData.uomType}
                onChange={(e) =>
                  setFormData({ ...formData, uomType: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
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
                value={formData.target}
                onChange={(e) =>
                  setFormData({ ...formData, target: e.target.value })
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
                min={1}
                max={100}
                value={formData.weightage}
                onChange={(e) =>
                  setFormData({ ...formData, weightage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Collaborators (You are included automatically)
            </label>
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2.5">
              {employees.map((emp) => (
                <label
                  key={emp._id}
                  className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={formData.employees.includes(emp._id)}
                    onChange={() => toggleEmployee(emp._id)}
                    className="accent-blue-600"
                  />
                  <span>
                    {emp.name} ({emp.email})
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create Shared Goal
            </button>
          </div>
        </form>
      </Modal>

      {/* UPDATE MODAL */}
      <Modal
        isOpen={Boolean(updatingGoal)}
        onClose={() => setUpdatingGoal(null)}
        title="Update Shared Goal Progress"
        subtitle={updatingGoal?.goalTitle}
      >
        <form onSubmit={handleUpdateSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Achievement (Target: {updatingGoal?.target})
            </label>
            <input
              type="text"
              required
              value={updateForm.achievement}
              onChange={(e) =>
                setUpdateForm({ ...updateForm, achievement: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Status
            </label>
            <select
              value={updateForm.status}
              onChange={(e) =>
                setUpdateForm({ ...updateForm, status: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="Not Started">Not Started</option>
              <option value="On Track">On Track</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUpdatingGoal(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Progress
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

export default SharedGoals;

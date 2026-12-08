import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

function GoalTemplates() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thrustArea: "",
    uomType: "Max",
    target: "",
    weightage: "20",
    priority: "Medium",
  });

  const canManage = user?.role === "Admin" || user?.role === "Manager";

  const fetchTemplates = async () => {
    try {
      const res = await axiosClient.get("/templates");
      setTemplates(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post("/templates/create", formData);
      toast.success("Template created");
      setShowCreate(false);
      setFormData({
        title: "",
        description: "",
        thrustArea: "",
        uomType: "Max",
        target: "",
        weightage: "20",
        priority: "Medium",
      });
      fetchTemplates();
    } catch (error) {
      toast.error(error.response?.data?.message || "Creation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this template?")) return;
    try {
      await axiosClient.delete(`/templates/${id}`);
      toast.success("Template deleted");
      fetchTemplates();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  return (
    <DashboardLayout
      title="Goal Templates Library"
      subtitle="Standardized OKR templates for quick goal creation."
      actions={
        canManage && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <AddIcon fontSize="small" />
            New Template
          </button>
        )
      }
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Title & Thrust Area</th>
                <th className="px-4 py-3.5">Description</th>
                <th className="px-4 py-3.5">Target / UOM</th>
                <th className="px-4 py-3.5">Weightage</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    Loading templates...
                  </td>
                </tr>
              ) : templates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    No templates available.
                  </td>
                </tr>
              ) : (
                templates.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <span className="text-[11px] font-semibold text-blue-600">
                        {item.thrustArea}
                      </span>
                      <p className="font-semibold text-slate-900">
                        {item.title}
                      </p>
                    </td>
                    <td className="max-w-md px-4 py-4 text-xs text-slate-600">
                      {item.description}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                      {item.target} ({item.uomType})
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {item.weightage}%
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={item.priority || "Medium"} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/dashboard?template=${item._id}`)
                          }
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Use Template
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete template"
                          >
                            <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Goal Template"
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
                Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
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
                Target (Numeric) *
              </label>
              <input
                type="number"
                required
                value={formData.target}
                onChange={(e) =>
                  setFormData({ ...formData, target: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Weightage (%) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                value={formData.weightage}
                onChange={(e) =>
                  setFormData({ ...formData, weightage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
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
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Template
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

export default GoalTemplates;

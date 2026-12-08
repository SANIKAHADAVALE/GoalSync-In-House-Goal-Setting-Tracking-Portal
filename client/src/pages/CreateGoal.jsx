import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axiosClient from "../api/axiosClient";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth, getHomeRouteByRole } from "../context/AuthContext";

function CreateGoal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    thrustArea: "",
    goalTitle: "",
    description: "",
    uomType: "Min",
    target: "",
    weightage: "",
    priority: "Medium",
    dueDate: "",
    quarter: "Q1",
  });

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axiosClient.get("/users/employees");
        setEmployees(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Unable to load employees");
      }
    };
    fetchEmployees();
  }, []);

  const handleSelect = (id) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedEmployees.length === 0) {
      toast.warning("Please select at least one employee.");
      return;
    }

    setSubmitting(true);
    try {
      await axiosClient.post("/goals/create", {
        ...formData,
        employeeIds: selectedEmployees,
      });

      toast.success("Goal assigned successfully");
      setFormData({
        thrustArea: "",
        goalTitle: "",
        description: "",
        uomType: "Min",
        target: "",
        weightage: "",
        priority: "Medium",
        dueDate: "",
        quarter: "Q1",
      });
      setSelectedEmployees([]);
      navigate(getHomeRouteByRole(user?.role));
    } catch (error) {
      toast.error(error.response?.data?.message || "Error creating goal");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout
      title="Assign Team Goal"
      subtitle="Create and assign standardized objectives to one or more employees."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* EMPLOYEE SELECTOR */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Select Employees ({selectedEmployees.length})
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedEmployees(employees.map((e) => e._id))}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedEmployees([])}
                className="text-xs font-semibold text-slate-500 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          <input
            type="text"
            placeholder="Search employee name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
          />

          <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
            {filteredEmployees.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No employees found.
              </p>
            ) : (
              filteredEmployees.map((emp) => (
                <label
                  key={emp._id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    selectedEmployees.includes(emp._id)
                      ? "border-blue-500 bg-blue-50/60"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedEmployees.includes(emp._id)}
                    onChange={() => handleSelect(emp._id)}
                    className="h-4 w-4 accent-blue-600"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {emp.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {emp.email} · {emp.department || "General"}
                    </p>
                  </div>
                </label>
              ))
            )}
          </div>
        </div>

        {/* GOAL DETAILS FORM */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Goal Specification
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Thrust Area *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Customer Retention"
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
                placeholder="e.g., Reduce Support Ticket SLA"
                value={formData.goalTitle}
                onChange={(e) =>
                  setFormData({ ...formData, goalTitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Description * (min 10 chars)
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Clear description of deliverable and success criteria..."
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
                placeholder="e.g., 95"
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
                placeholder="e.g., 30"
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
                  value={formData.quarter}
                  onChange={(e) =>
                    setFormData({ ...formData, quarter: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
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
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-end justify-end sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? "Assigning..." : "Assign Goal to Selected"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateGoal;

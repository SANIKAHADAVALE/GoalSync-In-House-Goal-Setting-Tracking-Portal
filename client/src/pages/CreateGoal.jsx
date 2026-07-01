import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";

function CreateGoal() {

  const token = localStorage.getItem("token");
const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  const [formData, setFormData] = useState({
    thrustArea: "",
    goalTitle: "",
    description: "",
    uomType: "Min",
    target: "",
    weightage: "",
    priority: "Medium",
    dueDate: "",
    quarter: "Q1"
  });

  // FETCH EMPLOYEES
  const fetchEmployees = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/users/employees",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setEmployees(res.data);

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // SELECT EMPLOYEE
  const handleSelect = (id) => {
    if (selectedEmployees.includes(id)) {
      setSelectedEmployees(selectedEmployees.filter(e => e !== id));
    } else {
      setSelectedEmployees([...selectedEmployees, id]);
    }
  };

  // SUBMIT GOAL
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      await axios.post(
        "http://localhost:5000/api/goals/create",
        {
          ...formData,
          employeeIds: selectedEmployees
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Goal Created Successfully");

      setFormData({
        thrustArea: "",
        goalTitle: "",
        description: "",
        uomType: "Min",
        target: "",
        weightage: "",
        priority: "Medium",
        dueDate: "",
        quarter: "Q1"
      });

      setSelectedEmployees([]);

    } catch (error) {
      alert(error.response?.data?.message || "Error creating goal");
    }
  };

  return (
    <>
      <Sidebar />

      <div style={{ marginLeft: "240px", padding: "20px" }}>

        <h1>Create Goal (Manager)</h1>

        {/* EMPLOYEE LIST */}
        <h3>Select Employees</h3>

        <div style={{ marginBottom: "20px" }}>
          {employees.map(emp => (
            <label key={emp._id} style={{ display: "block" }}>
              <input
  placeholder="Search employee..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  style={{ padding: "8px", marginBottom: "10px", width: "100%" }}
/>

<button
  type="button"
  onClick={() => setSelectedEmployees(employees.map(e => e._id))}
>
  Select All
</button>

<button
  type="button"
  onClick={() => setSelectedEmployees([])}
>
  Clear All
</button>

<div>
  {employees
    .filter(emp =>
      emp.name.toLowerCase().includes(search.toLowerCase())
    )
    .map(emp => (
      <label key={emp._id} style={{ display: "block" }}>
        <input
          type="checkbox"
          checked={selectedEmployees.includes(emp._id)}
          onChange={() => handleSelect(emp._id)}
        />
        {emp.name} ({emp.email})
      </label>
    ))}
</div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>

          <input
            placeholder="Thrust Area"
            value={formData.thrustArea}
            onChange={(e) =>
              setFormData({ ...formData, thrustArea: e.target.value })
            }
          />

          <br />

          <input
            placeholder="Goal Title"
            value={formData.goalTitle}
            onChange={(e) =>
              setFormData({ ...formData, goalTitle: e.target.value })
            }
          />

          <br />

          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />

          <br />

          <input
            placeholder="Target"
            value={formData.target}
            onChange={(e) =>
              setFormData({ ...formData, target: e.target.value })
            }
          />

          <br />

          <input
            type="number"
            placeholder="Weightage"
            value={formData.weightage}
            onChange={(e) =>
              setFormData({ ...formData, weightage: e.target.value })
            }
          />

          <br />

          <select
            value={formData.priority}
            onChange={(e) =>
              setFormData({ ...formData, priority: e.target.value })
            }
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <br />

          <select
            value={formData.quarter}
            onChange={(e) =>
              setFormData({ ...formData, quarter: e.target.value })
            }
          >
            <option>Q1</option>
            <option>Q2</option>
            <option>Q3</option>
            <option>Q4</option>
          </select>

          <br />

          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) =>
              setFormData({ ...formData, dueDate: e.target.value })
            }
          />

          <br /><br />

          <button type="submit">
            Create Goal
          </button>

        </form>

      </div>
    </>
  );
}

export default CreateGoal;
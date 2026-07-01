import { useEffect, useState } from "react";
import axios from "axios";

import DashboardLayout from "../components/DashboardLayout";
import StatsCard from "../components/StatsCard";

import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PeopleIcon from "@mui/icons-material/People";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

function CompletionDashboard() {

  const token = localStorage.getItem("token");

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {

    try {

      const res = await axios.get(
        "http://localhost:5000/api/reports/completion",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setRows(Array.isArray(res.data) ? res.data : []);

    } catch (err) {

      console.log(err);

      setRows([]);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    fetchDashboard();

  }, []);

  const completed =
    rows.filter(r => r.completed === "Completed").length;

  const pending =
    rows.length - completed;

  const employees =
    new Set(rows.map(r => r.email)).size;

  const pieData = [
    {
      name: "Completed",
      value: completed
    },
    {
      name: "Pending",
      value: pending
    }
  ];

  const COLORS = [
    "#43a047",
    "#ef5350"
  ];

  const filteredRows = rows.filter((row) => {

    const employee =
      (row.employee || "").toLowerCase();

    const goal =
      (row.goal || "").toLowerCase();

    return (
      employee.includes(search.toLowerCase()) ||
      goal.includes(search.toLowerCase())
    );

  });

  if (loading) {

    return (
      <DashboardLayout>
        <h2 style={{ padding: "40px" }}>
          Loading...
        </h2>
      </DashboardLayout>
    );

  }

  return (

    <DashboardLayout>

      <div
        style={{
          padding: "30px"
        }}
      >

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "30px"
          }}
        >

          <div>

            <h1
              style={{
                margin: 0,
                fontSize: "34px"
              }}
            >
              Completion Dashboard
            </h1>

            <p style={{ color: "gray" }}>
              Employee Goal Completion Overview
            </p>

          </div>

          <input
            placeholder="Search Employee / Goal"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "12px",
              width: "280px",
              borderRadius: "8px",
              border: "1px solid #ddd"
            }}
          />

        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "30px"
          }}
        >

          <StatsCard
            title="Employees"
            value={employees}
            icon={<PeopleIcon />}
            color="#1565c0"
          />

          <StatsCard
            title="Completed"
            value={completed}
            icon={<AssignmentTurnedInIcon />}
            color="#2e7d32"
          />

          <StatsCard
            title="Pending"
            value={pending}
            icon={<PendingActionsIcon />}
            color="#ef6c00"
          />

        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: "15px",
            padding: "20px",
            marginBottom: "30px",
            boxShadow: "0 5px 15px rgba(0,0,0,.15)"
          }}
        >

          <h2
            style={{
              textAlign: "center"
            }}
          >
            Completion Status
          </h2>

          <ResponsiveContainer
            width="100%"
            height={350}
          >

            <PieChart>

              <Pie
                data={pieData}
                dataKey="value"
                outerRadius={120}
                label
              >

                {
                  pieData.map((entry, index) => (

                    <Cell
                      key={index}
                      fill={COLORS[index]}
                    />

                  ))
                }

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: "15px",
            padding: "20px",
            boxShadow: "0 5px 15px rgba(0,0,0,.15)"
          }}
        >

          <table
            width="100%"
            cellPadding="14"
            style={{
              borderCollapse: "collapse"
            }}
          >

            <thead
              style={{
                background: "#1565c0",
                color: "white"
              }}
            >

              <tr>

                <th>Employee</th>
                <th>Email</th>
                <th>Goal</th>
                <th>Quarter</th>
                <th>Status</th>

              </tr>

            </thead>

            <tbody>

              {
                filteredRows.length === 0 ?

                  <tr>

                    <td
                      colSpan="5"
                      style={{
                        textAlign: "center",
                        padding: "30px"
                      }}
                    >
                      No completion records found
                    </td>

                  </tr>

                  :

                  filteredRows.map((row, index) => (

                    <tr key={index}>

                      <td>{row.employee || "-"}</td>

                      <td>{row.email || "-"}</td>

                      <td>{row.goal || "-"}</td>

                      <td>{row.quarter || "-"}</td>

                      <td>

                        <span
                          style={{
                            background:
                              row.completed === "Completed"
                                ? "#4caf50"
                                : "#ef5350",
                            color: "white",
                            padding: "6px 14px",
                            borderRadius: "20px"
                          }}
                        >
                          {row.completed === "Completed"
                            ? "Completed"
                            : "Pending"}
                        </span>

                      </td>

                    </tr>

                  ))

              }

            </tbody>

          </table>

        </div>

      </div>

    </DashboardLayout>

  );

}

export default CompletionDashboard;
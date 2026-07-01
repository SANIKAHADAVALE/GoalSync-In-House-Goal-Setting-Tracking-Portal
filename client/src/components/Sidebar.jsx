import { Link } from "react-router-dom";

function Sidebar() {

  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (

    <div style={sidebarStyle}>

      <h2>GoalSync</h2>

      {role === "Employee" && (
        <>
          <Link to="/dashboard" style={linkStyle}>
            Employee Dashboard
          </Link>

          <Link to="/completion" style={linkStyle}>
            Completion Dashboard
          </Link>
        </>
      )}

      {role === "Manager" && (
        <>
          <Link to="/manager" style={linkStyle}>
            Manager Dashboard
          </Link>

          <Link to="/completion" style={linkStyle}>
            Completion Dashboard
          </Link>

          <Link

to="/analytics"

style={linkStyle}

>

Analytics

</Link>
        </>
      )}

      {role === "Admin" && (
        <>
          <Link to="/admin" style={linkStyle}>
            Admin Dashboard
          </Link>

          <Link to="/completion" style={linkStyle}>
            Completion Dashboard
          </Link>

          <Link
to="/escalations"
style={linkStyle}
>
Escalations
</Link>

          <Link

to="/analytics"

style={linkStyle}

>

Analytics

</Link>
        </>
      )}

      

      <button
        onClick={logout}
        style={buttonStyle}
      >
        Logout
      </button>

    </div>

  );
}

const sidebarStyle = {
  width: "220px",
  height: "100vh",
  background: "#111827",
  color: "white",
  padding: "20px",
  position: "fixed",
  left: "0",
  top: "0",
  padding: "20px",
  boxSizing: "border-box"
};

const linkStyle = {
  display: "block",
  color: "white",
  marginBottom: "20px",
  textDecoration: "none"
};

const buttonStyle = {
  padding: "10px",
  width: "100%",
  border: "none",
  cursor: "pointer"
};

export default Sidebar;
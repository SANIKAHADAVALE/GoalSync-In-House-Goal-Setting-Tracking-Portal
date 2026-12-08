import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getHomeRouteByRole, useAuth } from "../context/AuthContext";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import BusinessIcon from "@mui/icons-material/Business";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const DEMO_ACCOUNTS = [
  { label: "Employee", email: "employee@goalsync.com", pass: "Employee@123" },
  { label: "Manager", email: "manager@goalsync.com", pass: "Manager@123" },
  { label: "Admin", email: "admin@goalsync.com", pass: "Admin@123" },
];

function Login() {
  const { login, register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(getHomeRouteByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      let loggedUser;
      if (mode === "login") {
        loggedUser = await login(email, password);
        toast.success(`Welcome back, ${loggedUser.name}`);
      } else {
        loggedUser = await register({ name, email, password, department });
        toast.success(`Account created! Welcome, ${loggedUser.name}`);
      }
      navigate(getHomeRouteByRole(loggedUser.role), { replace: true });
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Unable to reach server. Please ensure the backend API is running.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const applyDemo = (demo) => {
    setMode("login");
    setErrorMsg("");
    setEmail(demo.email);
    setPassword(demo.pass);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl lg:grid-cols-2">
        {/* LEFT HERO PANEL */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-8 text-white sm:p-12">
          <div>
            <div className="inline-flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-2 backdrop-blur-xs">
              <TrackChangesIcon fontSize="medium" />
              <span className="text-xl font-bold tracking-tight">GoalSync</span>
            </div>

            <h1 className="mt-8 text-3xl font-extrabold tracking-tight sm:text-4xl">
              In-House Goal Setting & Performance Tracking
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-blue-100 sm:text-base">
              Align employee objectives with company strategy, streamline manager
              approvals, and monitor quarterly check-ins with real-time analytics.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-blue-50">
              {[
                "JWT Authentication & Role-Based Access Control",
                "Weightage Validation & Goal Cycle Governance",
                "Quarterly Check-Ins & Evidence Attachments",
                "Shared Cross-Team Goals & Escalation Tracking",
                "Executive Analytics & CSV Report Exports",
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-2.5">
                  <CheckCircleIcon
                    sx={{ fontSize: 18 }}
                    className="text-emerald-300"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-10 text-xs text-blue-200/80">
            GoalSync Enterprise Portal &copy; 2026
          </p>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg("");
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMsg("");
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">
            {mode === "login"
              ? "Sign in to your workspace"
              : "Register as an Employee"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "login"
              ? "Enter your credentials to access your role-specific dashboard."
              : "New accounts start with Employee access; Admins can promote roles."}
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white">
                    <PersonIcon
                      fontSize="small"
                      className="mr-2.5 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Sanika Hadavale"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-transparent text-sm text-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Department
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white">
                    <BusinessIcon
                      fontSize="small"
                      className="mr-2.5 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="Engineering"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full bg-transparent text-sm text-slate-900 outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Work Email
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white">
                <EmailIcon
                  fontSize="small"
                  className="mr-2.5 text-slate-400"
                />
                <input
                  type="email"
                  required
                  placeholder="you@goalsync.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 focus-within:border-blue-600 focus-within:bg-white">
                <LockIcon fontSize="small" className="mr-2.5 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="ml-2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <VisibilityOffIcon fontSize="small" />
                  ) : (
                    <VisibilityIcon fontSize="small" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create Employee Account"}
            </button>
          </form>

          {/* DEMO QUICK FILL */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-600">
              Demo Credentials (Quick Fill):
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => applyDemo(demo)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

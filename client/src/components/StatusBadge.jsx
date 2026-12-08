function StatusBadge({ status, variant }) {
  const styles = {
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "On Track": "bg-blue-50 text-blue-700 border-blue-200",
    Submitted: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "Pending Review": "bg-amber-50 text-amber-700 border-amber-200",
    "Not Started": "bg-slate-100 text-slate-700 border-slate-200",
    Draft: "bg-slate-100 text-slate-600 border-slate-200",
    "Needs Revision": "bg-rose-50 text-rose-700 border-rose-200",
    High: "bg-rose-50 text-rose-700 border-rose-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Open: "bg-rose-50 text-rose-700 border-rose-200",
    Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  const badgeClass =
    styles[variant || status] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${badgeClass}`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;

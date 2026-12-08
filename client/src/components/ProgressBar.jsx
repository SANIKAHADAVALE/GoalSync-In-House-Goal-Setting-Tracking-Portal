export function calculateGoalProgress(goal) {
  if (!goal) return 0;
  const ach = parseFloat(goal.achievement);
  const tgt = parseFloat(goal.target);

  if (goal.status === "Completed") return 100;

  if (goal.uomType === "Zero") {
    if (!Number.isNaN(ach) && ach === 0) return 100;
    return 0;
  }

  if (Number.isNaN(ach) || Number.isNaN(tgt) || tgt <= 0) {
    if (goal.checkIns && goal.checkIns.length > 0) {
      const latest = goal.checkIns[goal.checkIns.length - 1];
      return Math.max(0, Math.min(100, Number(latest.progress) || 0));
    }
    return 0;
  }

  return Math.max(0, Math.min(100, (ach / tgt) * 100));
}

function ProgressBar({ value = 0 }) {
  const safeValue = Number.isFinite(Number(value))
    ? Math.max(0, Math.min(100, Number(value)))
    : 0;

  const barColor =
    safeValue >= 100
      ? "bg-emerald-500"
      : safeValue >= 50
      ? "bg-blue-600"
      : safeValue > 0
      ? "bg-amber-500"
      : "bg-slate-300";

  return (
    <div className="min-w-[110px]">
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
      <div className="mt-1 text-right text-[11px] font-semibold text-slate-600">
        {safeValue.toFixed(0)}%
      </div>
    </div>
  );
}

export default ProgressBar;

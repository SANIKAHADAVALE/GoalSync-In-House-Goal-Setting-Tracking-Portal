import StatusBadge from "./StatusBadge";
import ProgressBar, { calculateGoalProgress } from "./ProgressBar";
import GroupIcon from "@mui/icons-material/Group";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

function SharedGoalCard({ goal, currentUserId, currentUserRole, onUpdate, onDelete }) {
  const progress = calculateGoalProgress(goal);
  const canDelete =
    currentUserRole === "Admin" ||
    goal.primaryOwner?._id === currentUserId ||
    goal.primaryOwner === currentUserId;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              {goal.thrustArea}
            </span>
            <h3 className="mt-2 text-base font-bold text-slate-900">
              {goal.goalTitle}
            </h3>
          </div>
          <StatusBadge status={goal.status} />
        </div>

        {goal.description && (
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">
            {goal.description}
          </p>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
          <div>
            <span className="text-slate-500">Target</span>
            <p className="font-semibold text-slate-900">
              {goal.target} ({goal.uomType})
            </p>
          </div>
          <div>
            <span className="text-slate-500">Achievement</span>
            <p className="font-semibold text-slate-900">{goal.achievement}</p>
          </div>
          <div>
            <span className="text-slate-500">Weightage</span>
            <p className="font-semibold text-slate-900">{goal.weightage}%</p>
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar value={progress} />
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
          <GroupIcon sx={{ fontSize: 16 }} className="text-slate-400" />
          <span className="font-medium text-slate-700">Owner:</span>
          <span>{goal.primaryOwner?.name || "Unknown"}</span>
        </div>

        {goal.employees?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {goal.employees.map((emp) => (
              <span
                key={emp._id}
                className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                {emp.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onUpdate(goal)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          <EditOutlinedIcon sx={{ fontSize: 15 }} />
          Update Progress
        </button>
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(goal._id)}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <DeleteOutlineIcon sx={{ fontSize: 15 }} />
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default SharedGoalCard;

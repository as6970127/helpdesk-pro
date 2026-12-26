const statusStyles = {
  Open: "bg-blue-500/10 text-blue-400",
  "In Progress": "bg-yellow-500/10 text-yellow-400",
  Resolved: "bg-green-500/10 text-green-400",
  Closed: "bg-slate-500/10 text-slate-400",
  Pending: "bg-orange-500/10 text-orange-400",

  Active: "bg-green-500/10 text-green-400",
  Inactive: "bg-red-500/10 text-red-400",
};

function StatusBadge({ status }) {
  const style = statusStyles[status] || "bg-slate-500/10 text-slate-400";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${style}`}
    >
      {status || "Unknown"}
    </span>
  );
}

export default StatusBadge;

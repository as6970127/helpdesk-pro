const priorityStyles = {
  High: "bg-red-500/10 text-red-400",
  Medium: "bg-yellow-500/10 text-yellow-400",
  Low: "bg-green-500/10 text-green-400",
};

function PriorityBadge({ priority }) {
  const style = priorityStyles[priority] || "bg-slate-500/10 text-slate-400";

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>
      {priority || "Unknown"}
    </span>
  );
}

export default PriorityBadge;

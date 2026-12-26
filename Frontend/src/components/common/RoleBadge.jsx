const roleStyles = {
  Admin: "bg-purple-500/10 text-purple-400",
  "Support Agent": "bg-blue-500/10 text-blue-400",
  Employee: "bg-green-500/10 text-green-400",
};

function RoleBadge({ role }) {
  const style = roleStyles[role] || "bg-slate-500/10 text-slate-400";

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>
      {role || "Unknown"}
    </span>
  );
}

export default RoleBadge;

import { Inbox } from "lucide-react";

function EmptyState({
  title = "No data found",
  message = "There is nothing to display here.",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-800">
        <Inbox size={24} className="text-slate-400" />
      </div>

      <h3 className="text-base font-semibold text-white">{title}</h3>

      <p className="mt-2 max-w-md text-sm text-slate-400">{message}</p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;

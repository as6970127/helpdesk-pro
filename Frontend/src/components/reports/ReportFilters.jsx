import Select from "../common/Select.jsx";
import { RefreshCw } from "lucide-react";


function ReportFilters({
  days = 30,
  onDaysChange,
  onRefresh,
  loading = false,
  lastUpdated = null,
}) {
  const options = [
    {
      value: "7",
      label: "Last 7 Days",
    },
    {
      value: "30",
      label: "Last 30 Days",
    },
    {
      value: "90",
      label: "Last 90 Days",
    },
    {
      value: "365",
      label: "Last 365 Days",
    },
  ];

  const formattedLastUpdated = lastUpdated
    ? new Date(lastUpdated).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Not updated yet";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-sm font-semibold text-white">Report Filters</h2>

        <p className="mt-1 text-xs text-slate-500">
          Select the ticket trend period.
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Last updated:{" "}
          <span className="text-slate-400">{formattedLastUpdated}</span>
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-end">
        <div className="w-full sm:w-52">
          <Select
            value={String(days)}
            onChange={(event) => onDaysChange(Number(event.target.value))}
            options={options}
          />
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-4 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>
    </div>
  );
}

export default ReportFilters;

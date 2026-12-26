import { CheckCircle2, CircleUserRound, Ticket, XCircle } from "lucide-react";

function AgentPerformance({ data = [], loading = false }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div>
        <h2 className="text-lg font-semibold text-white">
          Support Agent Performance
        </h2>

        <p className="text-sm text-slate-400">
          Ticket workload and resolution statistics for active support agents.
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-slate-400">
              Loading agent performance...
            </p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-slate-400">
              No agent performance data available.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-162.5">
            <thead>
              <tr className="border-b border-slate-800 text-left">
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Agent
                </th>

                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Assigned
                </th>

                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Resolved
                </th>

                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Closed
                </th>
              </tr>
            </thead>

            <tbody>
              {data.map((agent) => (
                <tr
                  key={agent.agentId}
                  className="border-b border-slate-800 last:border-b-0"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950">
                        <CircleUserRound size={18} className="text-slate-400" />
                      </div>

                      <span className="text-sm font-medium text-white">
                        {agent.agentName}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Ticket size={16} className="text-slate-500" />
                      {agent.assignedTickets}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle2 size={16} className="text-slate-500" />
                      {agent.resolvedTickets}
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <XCircle size={16} className="text-slate-500" />
                      {agent.closedTickets}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AgentPerformance;

import { Eye, Trash2, UserCheck, UserPlus  } from "lucide-react";

import Loader from "../common/Loader.jsx";
import EmptyState from "../common/EmptyState.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import { useSelector } from "react-redux";

function TicketTable({
  tickets = [],
  loading = false,
  onView,
  onDelete,
  canAssign = false,
  onAssign,
  hasActiveFilters,
  currentPage = 1,
  limit = 5,
  }) {
  const startIndex = (currentPage - 1) * limit;

  const user = useSelector((store) => store.auth.user);
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      {tickets.length === 0 && !loading ? (
        <div className="p-5">
          <EmptyState
            title={hasActiveFilters ? "No Matching Tickets" : "No Ticket found"}
            message={
              hasActiveFilters
                ? "Try changing your search or filters."
                : "There are no Ticket available."
            }
          />
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/70">
              <Loader text="Loading tickets..." />
            </div>
          )}
          <table className="w-full min-w-200">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900">
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  S.No.
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ticket
                </th>

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Subject
                </th>

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Priority
                </th>
                {canAssign && (
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Assigned To
                  </th>
                )}

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Created
                </th>

                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {tickets.map((ticket, index) => {
                const canModifyAssignment =
                  user?.role === "Admin" ||
                  !ticket.assigned_to ||
                  Number(ticket.assigned_to) === Number(user?.id);

                return (
                  <tr
                    key={ticket.id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4 text-sm text-slate-400">
                      {startIndex + index + 1}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-blue-400">
                      {ticket.ticket_code}
                    </td>

                    <td className="block truncate max-w-62.5 px-5 py-4 text-sm text-white">
                      {ticket.subject}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={ticket.status} />
                    </td>

                    <td className="px-5 py-4">
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    {canAssign && (
                      <td className="px-5 py-4">
                        <span className="text-sm text-slate-300">
                          {ticket.assigned_to_name || "Unassigned"}
                        </span>
                      </td>
                    )}

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                      {ticket.created_at
                        ? new Date(ticket.created_at).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-4">
                        {canAssign && (
                          <button
                            type="button"
                            onClick={() =>
                              canModifyAssignment && onAssign?.(ticket)
                            }
                            title={
                              !canModifyAssignment
                                ? "Only the assigned Support Agent or Admin can reassign this ticket"
                                : ticket.assigned_to
                                  ? "Reassign ticket"
                                  : "Assign ticket"
                            }
                            disabled={!canModifyAssignment}
                            className={`text-sm font-medium transition ${
                              canModifyAssignment
                                ? "text-blue-400 hover:text-blue-300"
                                : "cursor-not-allowed text-slate-600 opacity-50"
                            }`}
                          >
                            {ticket.assigned_to ? (
                              <UserCheck size={18} />
                            ) : (
                              <UserPlus size={18} />
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onView?.(ticket)}
                          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
                        >
                          <Eye size={20} />
                        </button>

                        {user?.role === "Admin" && (
                          <button
                            type="button"
                            onClick={() => onDelete?.(ticket)}
                            className="text-sm font-medium text-red-400 transition hover:text-red-300"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TicketTable;

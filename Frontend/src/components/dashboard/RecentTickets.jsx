import { Clock3 } from "lucide-react";
import { useEffect, useState } from "react";

import { getRecentTickets } from "../../services/dashboardService.js";
import toast from "react-hot-toast";
import Loader from "../common/Loader.jsx";
import EmptyState from "../common/EmptyState.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import { useSelector } from "react-redux";

function RecentTickets({ onTicketClick, updatedTicket }) {
  const currentUser = useSelector((store) => store.auth.user);

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!updatedTicket) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTickets((currentTickets) =>
      currentTickets.map((ticket) =>
        ticket.id === updatedTicket.id
          ? {
              ...ticket,
              status: updatedTicket.status,
            }
          : ticket,
      ),
    );
  }, [updatedTicket]);

  useEffect(() => {
    const fetchRecentTickets = async () => {
      try {
        const response = await getRecentTickets();

        setTickets(response.tickets);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable To Load Recent Tickets.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecentTickets();
  }, []);

  const getDescription = () => {
    if (currentUser?.role === "Support Agent") {
      return "Tickets assigned to you and unassigned tickets";
    }

    if (currentUser?.role === "Employee") {
      return "Your recent tickets";
    }

    return "Latest support tickets";
  };

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900">
        <Loader text="Loading recent tickets..." />
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-white">Recent Tickets</h2>

          <p className="mt-1 text-xs text-slate-400">{getDescription()}</p>
        </div>

        {tickets.length > 5 && (
          <button
            type="button"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            View All
          </button>
        )}
      </div>

      {/* Tickets */}
      {tickets.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title="No recent tickets"
            message="There are no tickets to display."
          />
        </div>
      ) : (
        <div className="custom-scrollbar h-80 overflow-y-auto divide-y divide-slate-800">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => onTicketClick?.(ticket)}
              className="flex cursor-pointer flex-col gap-3 px-5 py-4 transition hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    {ticket.ticket_code}
                  </span>

                  <StatusBadge status={ticket.status} />
                </div>

                <h3 className="mt-1 truncate text-sm font-medium text-white">
                  {ticket.subject}
                </h3>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <PriorityBadge priority={ticket.priority} />

                <span className="flex items-center gap-1 text-slate-500">
                  <Clock3 size={14} />
                  {new Date(ticket.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentTickets;

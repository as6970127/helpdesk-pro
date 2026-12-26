import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import Loader from "../common/Loader.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import { getUserAssignedTickets } from "../../services/userService.js";
import { getTicketById } from "../../services/ticketService.js";
import TicketDetailsModal from "../tickets/TicketDetailsModal.jsx";

function UserAssignedTickets({ userId }) {
  
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const fetchAssignedTickets = async () => {
      setLoading(true);

      try {
        const response = await getUserAssignedTickets(userId);

        setTickets(response.tickets || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load assigned tickets.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedTickets();
  }, [userId]);

  const handleViewTicket = async (ticket) => {
    setSelectedTicket(null);
    setDetailsLoading(true);
    setShowDetailsModal(true);

    try {
      const ticketDetails = await getTicketById(ticket.id);

      setSelectedTicket(ticketDetails);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load ticket details.",
      );

      setShowDetailsModal(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold text-white">
        Assigned Tickets
      </h3>

      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <Loader text="Loading assigned tickets..." />
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-500">
            No tickets assigned to this user.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          <div className="max-h-64 overflow-y-auto">
            <table className="w-full min-w-162.5 text-left">
              <thead className="sticky top-0 border-b border-slate-800 bg-slate-950">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Ticket
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Subject
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </th>

                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Priority
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {tickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => handleViewTicket(ticket)}
                    className="cursor-pointer transition hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="text-sm font-medium text-blue-400">
                        {ticket.ticket_code}
                      </span>
                    </td>

                    <td className="max-w-xs px-4 py-3">
                      <p className="truncate text-sm text-slate-300">
                        {ticket.subject}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={ticket.status} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      
        <TicketDetailsModal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedTicket(null);
        }}
        ticket={selectedTicket}
        loading={detailsLoading}
        viewOnly
      />
    </div>
  );
}

export default UserAssignedTickets;

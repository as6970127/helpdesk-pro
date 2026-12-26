import Modal from "../common/Modal.jsx";
import TicketAssignment from "./TicketAssignment.jsx";

function TicketAssignmentModal({ isOpen, onClose, ticket, onAssigned }) {
  if (!ticket) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={ticket.assigned_to ? "Reassign Ticket" : "Assign Ticket"}
      size="md"
    >
      <div className="space-y-5">
        <div>
          <p className="text-sm text-slate-400">Ticket</p>

          <p className="mt-1 text-lg font-semibold text-blue-400">
            {ticket.ticket_code}
          </p>

          <p className="mt-1 text-sm text-slate-300">{ticket.subject}</p>
        </div>
        <TicketAssignment
          ticketId={ticket.id}
          assignedTo={ticket.assigned_to}
          onAssigned={onAssigned}
        />
      </div>
    </Modal>
  );
}

export default TicketAssignmentModal;

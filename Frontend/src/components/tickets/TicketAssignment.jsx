import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import Select from "../common/Select.jsx";
import Button from "../common/Button.jsx";

import {
  getAssignableUsers,
  assignTicket,
} from "../../services/ticketService.js";

function TicketAssignment({ ticketId, assignedTo = null, onAssigned }) {
  const user = useSelector((state) => state.auth.user);

  const canAssign = user?.role === "Admin" || user?.role === "Support Agent";


  const canModifyAssignment =
    user?.role === "Admin" ||
    !assignedTo ||
    Number(assignedTo) === Number(user?.id);

  const [assignableUsers, setAssignableUsers] = useState([]);

  const [selectedUser, setSelectedUser] = useState(
    assignedTo ? String(assignedTo) : "",
  );

  const [loading, setLoading] = useState(false);

  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedUser(assignedTo ? String(assignedTo) : "");
  }, [assignedTo]);

  useEffect(() => {
    if (!canAssign) {
      return;
    }

    const fetchAssignableUsers = async () => {
      try {
        setLoading(true);

        const response = await getAssignableUsers();

        setAssignableUsers(response.users || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load assignable users.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignableUsers();
  }, [canAssign]);

  const handleAssign = async () => {
    if (!ticketId) {
      return;
    }

    try {
      setAssignLoading(true);

      const response = await assignTicket(
        ticketId,
        selectedUser ? Number(selectedUser) : null,
      );

      toast.success(
        selectedUser
          ? assignedTo
            ? "Ticket reassigned successfully."
            : "Ticket assigned successfully."
          : "Ticket unassigned successfully.",
      );

      onAssigned?.(response.assignment || null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to assign ticket.");
    } finally {
      setAssignLoading(false);
    }
  };

  if (!canAssign) {
    return null;
  }

  const userOptions = [
    // Allow Admin or the current assigned agent to remove the assignment.
    {
      value: "",
      label: "Unassign Ticket",
    },

    ...assignableUsers.map((user) => ({
      value: String(user.id),
      label: `${user.full_name} (${user.role})`,
    })),
  ];
  
  return (
    <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/40 p-4">
      <h3 className="text-sm font-semibold text-white">Ticket Assignment</h3>

      <p className="mt-1 text-xs text-slate-400">
        Assign or reassign this ticket to a Support Agent.
      </p>

      {!canModifyAssignment && (
        <p className="mt-2 text-xs text-amber-400">
          Only the currently assigned Support Agent or Admin can reassign this
          ticket.
        </p>
      )}

      <div className="mt-4">
        <Select
          label="Assigned To"
          name="assigned_to"
          value={selectedUser}
          onChange={(event) => {
            setSelectedUser(event.target.value);
          }}
          options={userOptions}
          placeholder={
            loading
              ? "Loading agents..."
              : assignedTo
                ? "Select Support Agent"
                : "Unassigned"
          }
          disabled={loading || assignLoading || !canModifyAssignment}
        />
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          type="button"
          variant="primary"
          loading={assignLoading}
          disabled={loading || !canModifyAssignment}
          onClick={handleAssign}
        >
          {selectedUser
            ? assignedTo
              ? "Reassign Ticket"
              : "Assign Ticket"
            : "Unassign Ticket"}
        </Button>
      </div>
    </div>
  );
}

export default TicketAssignment;

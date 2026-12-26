import { useSelector } from "react-redux";
import ReopenTicket from "./ReopenTicket.jsx";
import Modal from "../common/Modal.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import Button from "../common/Button.jsx";
import Loader from "../common/Loader.jsx";
import Select from "../common/Select.jsx";
// import TicketAssignment from "./TicketAssignment.jsx";
import { useState } from "react";
import CommentInput from "../comments/CommentInput.jsx";
import CommentList from "../comments/CommentList.jsx";

function TicketDetailsModal({
  isOpen,
  onClose,
  ticket,
  loading = false,
  onStatusChange,
  statusLoading = false,
  // onAssigned,
  viewOnly = false,
}) {
  const currentUser = useSelector((store) => store.auth.user);

  const [commentRefreshKey, setCommentRefreshKey] = useState(0);

  const getAvailableStatuses = (currentStatus, role) => {
    // Employee can only confirm a resolved ticket.
    if (role === "Employee") {
      return currentStatus === "Resolved"
        ? [
            {
              value: "Closed",
              label: "Confirm Resolution",
            },
          ]
        : [];
    }

    // Support Agent can only progress an assigned ticket.
    if (role === "Support Agent") {
      if (currentStatus === "Open") {
        return [
          {
            value: "In Progress",
            label: "Move To In Progress",
          },
        ];
      }

      if (currentStatus === "In Progress") {
        return [
          {
            value: "Resolved",
            label: "Mark As Resolved",
          },
        ];
      }

      return [];
    }

    // Admin can use any valid status.
    if (role === "Admin") {
      return [
        {
          value: "Open",
          label: "Open",
        },
        {
          value: "In Progress",
          label: "In Progress",
        },
        {
          value: "Resolved",
          label: "Resolved",
        },
        {
          value: "Closed",
          label: "Closed",
        },
      ].filter((option) => option.value !== currentStatus);
    }

    return [];
  };

  const availableStatuses = ticket
    ? getAvailableStatuses(ticket.status, currentUser?.role)
    : [];

  if (!ticket && !loading) {
    return null;
  }

  if (loading) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Ticket Details" size="lg">
        <div className="min-h-48">
          <Loader text="Loading ticket details..." />
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ticket Details" size="lg">
      <div className="space-y-6">
        {/* Ticket Header */}
        <div className="flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-400">Ticket</p>

            <p className="mt-1 text-lg font-semibold text-blue-400">
              {ticket.ticket_code}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge status={ticket.status} />

            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>

        <div>
          {!viewOnly && (
            <Select
              label="Update Status"
              name="status"
              value=""
              placeholder="Select new status"
              onChange={(event) => onStatusChange?.(event.target.value)}
              options={availableStatuses}
              disabled={statusLoading || ticket.status === "Closed"}
            />
          )}
        </div>

        {currentUser?.role === "Employee" && ticket?.status === "Closed" && (
          <ReopenTicket ticketId={ticket.id} onRequested={onClose} />
        )}

        {/* Subject */}
        <div>
          <p className="mb-2 text-sm font-medium text-slate-400">Subject</p>

          <p className="text-base font-medium text-white">{ticket.subject}</p>
        </div>

        {/* Description */}
        <div>
          <p className="mb-2 text-sm font-medium text-slate-400">Description</p>

          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-300">
              {ticket.description || "-"}
            </p>
          </div>
        </div>

        {/* Ticket Information */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-400">Category</p>

            <p className="mt-1 text-sm font-medium text-white">
              {ticket.category_name || "-"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">Created By</p>

            <p className="mt-1 text-sm font-medium text-white">
              {ticket.created_by_name || "-"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">Assigned To</p>
            <p className="mt-1 text-sm font-medium text-white">
              {ticket.assigned_to_name || "Unassigned"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">Assigned By</p>

            <p className="mt-1 text-sm font-medium text-white">
              {ticket.assigned_by_name || "--"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">Created At</p>

            <p className="mt-1 text-sm font-medium text-white">
              {ticket.created_at
                ? new Date(ticket.created_at).toLocaleString()
                : "-"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-400">Last Updated</p>

            <p className="mt-1 text-sm font-medium text-white">
              {ticket.updated_at
                ? new Date(ticket.updated_at).toLocaleString()
                : "-"}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-800 pt-5">
          <CommentList
            ticketId={ticket?.id}
            ticketStatus={ticket?.status}
            refreshKey={commentRefreshKey}
            onCommentChanged={() => {
              setCommentRefreshKey((current) => current + 1);
            }}
          />
          <CommentInput
            ticketId={ticket?.id}
            disabled={ticket?.status === "Closed"}
            onCommentAdded={() => {
              setCommentRefreshKey((current) => current + 1);
            }}
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-800 pt-5">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default TicketDetailsModal;

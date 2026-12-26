import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import Button from "../common/Button.jsx";
import Loader from "../common/Loader.jsx";
import EmptyState from "../common/EmptyState.jsx";

import {
  getReopenRequests,
  approveReopenRequest,
  rejectReopenRequest,
} from "../../services/reopenRequestService.js";

function ReopenRequestList() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getReopenRequests();

      setRequests(response.requests || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load reopen requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRequests();
  }, [fetchRequests]);

  const handleApprove = async (requestId) => {
    try {
      setActionLoading(requestId);

      await approveReopenRequest(requestId);

      toast.success("Ticket reopen request approved.");

      setRequests((currentRequests) =>
        currentRequests.filter((request) => request.id !== requestId),
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to approve reopen request.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (requestId) => {
    try {
      setActionLoading(requestId);

      await rejectReopenRequest(requestId);

      toast.success("Ticket reopen request rejected.");

      setRequests((currentRequests) =>
        currentRequests.filter((request) => request.id !== requestId),
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to reject reopen request.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-40 items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <EmptyState
        title="No Pending Reopen Requests"
        message="There are no ticket reopen requests waiting for review."
      />
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div
          key={request.id}
          className="rounded-lg border border-slate-800 bg-slate-950/40 p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                {request.ticket_code}
              </h3>

              <p className="mt-1 text-sm text-slate-300">{request.subject}</p>

              <p className="mt-2 text-xs text-slate-400">
                Requested by: {request.requested_by_name}
              </p>
            </div>

            <span className="w-fit rounded-full bg-yellow-500/10 px-2.5 py-1 text-xs font-medium text-yellow-400">
              Pending
            </span>
          </div>

          <div className="mt-4 rounded-md border border-slate-800 bg-slate-900/60 p-3">
            <p className="text-xs font-medium text-slate-400">Reopen Reason</p>

            <p className="mt-1 text-sm text-slate-200">{request.reason}</p>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              loading={actionLoading === request.id}
              disabled={actionLoading !== null}
              onClick={() => handleReject(request.id)}
            >
              Reject
            </Button>

            <Button
              type="button"
              variant="primary"
              loading={actionLoading === request.id}
              disabled={actionLoading !== null}
              onClick={() => handleApprove(request.id)}
            >
              Approve
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ReopenRequestList;

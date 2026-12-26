import { useState } from "react";
import toast from "react-hot-toast";

import Button from "../common/Button.jsx";
import Textarea from "../common/Textarea.jsx";

import { requestReopen } from "../../services/reopenRequestService.js";

function ReopenTicket({ ticketId, onRequested }) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error("Please provide a reason for reopening the ticket.");
      return;
    }

    try {
      setLoading(true);

      await requestReopen(ticketId, reason.trim());

      toast.success("Reopen request submitted successfully.");

      setReason("");

      onRequested?.();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to submit reopen request.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/40 p-4">
      <h3 className="text-sm font-semibold text-white">Request Reopening</h3>

      <p className="mt-1 text-xs text-slate-400">
        If the issue still exists, explain why this ticket needs to be reopened.
      </p>

      <div className="mt-4">
        <Textarea
          label="Reason"
          name="reopen_reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain why the issue still exists..."
          rows={4}
          disabled={loading}
        />
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          type="button"
          variant="primary"
          loading={loading}
          disabled={!reason.trim()}
          onClick={handleSubmit}
        >
          Request Reopening
        </Button>
      </div>
    </div>
  );
}

export default ReopenTicket;

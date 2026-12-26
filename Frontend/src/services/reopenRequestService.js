import api from "./api.js";

// Employee submits a request to reopen a closed ticket.
export const requestReopen = async (ticketId, reason) => {
  const response = await api.post(`/reopen-requests/${ticketId}/request`, {
    reason,
  });

  return response.data;
};

// Admin/Support Agent loads pending reopen requests.
export const getReopenRequests = async () => {
  const response = await api.get("/reopen-requests");

  return response.data;
};

// Admin/Support Agent approves a reopen request.
export const approveReopenRequest = async (requestId) => {
  const response = await api.patch(`/reopen-requests/${requestId}/approve`);

  return response.data;
};

// Admin/Support Agent rejects a reopen request.
export const rejectReopenRequest = async (requestId) => {
  const response = await api.patch(`/reopen-requests/${requestId}/reject`);

  return response.data;
};

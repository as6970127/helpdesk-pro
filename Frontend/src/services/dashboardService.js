import api from "./api.js";

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");

  return response.data;
};

export const updateTicketStatus = async (ticketId, status) => {
  const response = await api.patch(`/tickets/${ticketId}/status`, {
    status,
  });

  return response.data;
};

export const getRecentTickets = async () => {
  const response = await api.get("/dashboard/recent-tickets");

  return response.data;
};

export const getRecentActivity = async () => {
  const response = await api.get("/dashboard/recent-activity");

  return response.data;
};



import api from "./api.js";

export const createTicket = async (ticketData) => {
  const response = await api.post("/tickets", ticketData);

  return response.data;
};

export const getTicketById = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}`);

  return response.data.ticket;
};

export const getTickets = async ({
  page = 1,
  limit = 5,
  search = "",
  status = "",
  priority = "",
  category = "",
  sort = "newest",
  assignment = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (status) {
    params.append("status", status);
  }

  if (priority) {
    params.append("priority", priority);
  }

  if (category) {
    params.append("category", category);
  }

  if (sort) {
    params.append("sort", sort);
  }

  if (assignment) {
    params.append("assignment", assignment);
  }

  const response = await api.get(`/tickets?${params.toString()}`);

  return response.data;
};

export const updateTicketStatus = async (ticketId, status) => {
  const response = await api.patch(`/tickets/${ticketId}/status`, {
    status,
  });

  return response.data;
};


export const getAssignableUsers = async () => {
  const response = await api.get("/users/assignable");

  return response.data;
};

export const assignTicket = async (ticketId, assignedTo) => {
  const response = await api.patch(`/tickets/${ticketId}/assign`, {
    assigned_to: assignedTo,
  });

  return response.data;
};


export const getTicketAssignments = async ({
  page = 1,
  limit = 5,
  search = "",
  assignment = "",
} = {}) => {
  const response = await api.get("/tickets/assignments", {
    params: {
      page,
      limit,
      search,
      assignment,
    },
  });

  return response.data;
};

export const deleteTicket = async (ticketId) => {
  const response = await api.delete(`/tickets/${ticketId}`);

  return response.data;
};



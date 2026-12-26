import api from "./api.js";

export const getReportSummary = async () => {
  const response = await api.get("/reports/summary");

  return response.data;
};

export const getTicketStatusReport = async () => {
  const response = await api.get("/reports/status");

  return response.data;
};

export const getTicketPriorityReport = async () => {
  const response = await api.get("/reports/priority");

  return response.data;
};

export const getTicketCategoryReport = async () => {
  const response = await api.get("/reports/category");

  return response.data;
};

export const getTicketTrendReport = async (days = 30) => {
  const response = await api.get("/reports/trend", {
    params: {
      days,
    },
  });

  return response.data;
};

export const getUserReport = async () => {
  const response = await api.get("/reports/users");

  return response.data;
};

export const getAgentPerformanceReport = async () => {
  const response = await api.get("/reports/agents");

  return response.data;
};

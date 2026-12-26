import api from "./api.js";

export const getCategories = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  sort = "newest",
  activeOnly = false,
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (status !== "") {
    params.append("status", status);
  }

  if (sort) {
    params.append("sort", sort);
  }

  if (activeOnly) {
    params.append("activeOnly", "true");
  }

  const response = await api.get(`/categories?${params.toString()}`);

  return response.data;
};



export const createCategory = async (data) => {
  const response = await api.post("/categories", data);

  return response.data;
};

export const updateCategory = async (id, data) => {
  const response = await api.put(`/categories/${id}`, data);

  return response.data;
};

export const updateCategoryStatus = async (id, isActive) => {
  const response = await api.patch(`/categories/${id}/status`, {
    is_active: isActive,
  });

  return response.data;
};

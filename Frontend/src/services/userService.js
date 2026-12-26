import api from "./api";

export const getUsers = async ({
  page = 1,
  limit = 5,
  search = "",
  sort = "newest",
  role = "",
} = {}) => {
  const response = await api.get("/users", {
    params: {
      page,
      limit,
      search,
      sort,
      role,
    },
  });

  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post("/users", userData);

  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);

  return response.data;
};

export const updateUserStatus = async (id, is_active) => {
  const response = await api.patch(`/users/${id}/status`, {
    is_active,
  });

  return response.data;
};

export const getUserAssignedTickets = async (userId) => {
  const response = await api.get(`/users/${userId}/assigned-tickets`);

  return response.data;
};


export const changePassword = async (oldPassword, newPassword, confirmPassword) => {
  const response = await api.patch("/users/change-password", {
    oldPassword,
    newPassword,
    confirmPassword,
  });

  return response.data;
};



export const updateOwnProfile = async (full_name, email) => {
  const response = await api.patch("/users/profile", {
    full_name,
    email,
  });

  return response.data;
};



export const getUserSettings = async () => {
  const response = await api.get("/user-settings");

  return response.data;
};

export const updateUserSettings = async (settings) => {
  const response = await api.patch("/user-settings", settings);

  return response.data;
};

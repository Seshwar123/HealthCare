import api from "../api/axios";

export const notificationService = {
  getAll: async (params = {}) => {
    const response = await api.get("/server/notifications-api", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/server/notifications-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/notifications-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/notifications-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/notifications-api/${id}`);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.put(`/server/notifications-api/${id}`, { is_read: true });
    return response.data;
  }
};

export const authService = {
  validateSignup: async (userData) => {
    const response = await api.post("/server/user-signup-validation", userData);
    return response.data;
  }
};

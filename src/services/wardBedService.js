import api from "../api/axios";

export const wardBedService = {
  getAll: async (params = {}) => {
    const response = await api.get("/server/wards-beds-api", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/server/wards-beds-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/wards-beds-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/wards-beds-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/wards-beds-api/${id}`);
    return response.data;
  }
};

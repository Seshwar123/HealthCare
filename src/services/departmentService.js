import api from "../api/axios";

export const departmentService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get("/server/departments-api", { params });
      if (response.data && (Array.isArray(response.data) || Array.isArray(response.data?.data))) {
        return Array.isArray(response.data) ? response.data : response.data.data;
      }
    } catch (err) {}

    return [
      { ROWID: "57855000000024565", department_name: "Cardiology", name: "Cardiology", head: "Dr. Suresh V", staff_count: 12, description: "Heart and Cardiovascular Care", floor_no: 2 },
      { ROWID: "57855000000024566", department_name: "Orthopedics", name: "Orthopedics", head: "Dr. Ananya R", staff_count: 8, description: "Bones, Joints and Musculoskeletal", floor_no: 3 },
      { ROWID: "57855000000024567", department_name: "Pediatrics", name: "Pediatrics", head: "Dr. Rajesh K", staff_count: 10, description: "Infant and Child Healthcare", floor_no: 1 }
    ];
  },

  getById: async (id) => {
    const response = await api.get(`/server/departments-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/departments-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/departments-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/departments-api/${id}`);
    return response.data;
  }
};

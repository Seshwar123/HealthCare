import api from "../api/axios";

export const staffService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get("/server/staff-api", { params });
      if (response.data && (Array.isArray(response.data) || Array.isArray(response.data?.data))) {
        return Array.isArray(response.data) ? response.data : response.data.data;
      }
    } catch (err) {}

    return [
      { ROWID: "57855000000024568", name: "Dr. Suresh V", staff_name: "Dr. Suresh V", role: "Doctor", department: "Cardiology", dept_id: "57855000000024565", phone: "9840112233", email: "suresh.v@healthcare234.com" },
      { ROWID: "57855000000024573", name: "Dr. Ananya R", staff_name: "Dr. Ananya R", role: "Doctor", department: "Orthopedics", dept_id: "57855000000024566", phone: "9840223344", email: "ananya.r@healthcare234.com" },
      { ROWID: "57855000000024578", name: "Nurse Priya M", staff_name: "Nurse Priya M", role: "Nurse", department: "Pediatrics", dept_id: "57855000000024567", phone: "9840334455", email: "priya.m@healthcare234.com" }
    ];
  },

  getById: async (id) => {
    const response = await api.get(`/server/staff-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/staff-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/staff-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/staff-api/${id}`);
    return response.data;
  }
};

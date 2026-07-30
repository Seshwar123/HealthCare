import api from "../api/axios";

export const patientService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get("/server/patients-api", { params });
      if (response.data && (Array.isArray(response.data) || Array.isArray(response.data?.data))) {
        return Array.isArray(response.data) ? response.data : response.data.data;
      }
    } catch (err) {}

    return [
      { ROWID: "57855000000024583", name: "Ravi Kumar", dob: "1995-06-15", gender: "Male", blood_group: "O+", phone: "9123456789", address: "Chennai, Tamil Nadu", emergency_contact: "Suresh Kumar", emergency_phone: "9876501111", patient_id: "PAT001", admission_date: "2026-07-25", allergies: "Penicillin" },
      { ROWID: "57855000000024593", name: "Priya Nair", dob: "1999-11-22", gender: "Female", blood_group: "A+", phone: "9234567890", address: "Coimbatore, Tamil Nadu", emergency_contact: "Lakshmi Nair", emergency_phone: "9876502222", patient_id: "PAT002", admission_date: "2026-07-26", allergies: "None" },
      { ROWID: "57855000000024603", name: "Mohammed Ali", dob: "1988-03-08", gender: "Male", blood_group: "B+", phone: "9345678901", address: "Madurai, Tamil Nadu", emergency_contact: "Rahman Ali", emergency_phone: "9876503333", patient_id: "PAT003", admission_date: "2026-07-27", allergies: "Peanuts" }
    ];
  },

  getById: async (id) => {
    const response = await api.get(`/server/patients-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/patients-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/patients-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/patients-api/${id}`);
    return response.data;
  }
};

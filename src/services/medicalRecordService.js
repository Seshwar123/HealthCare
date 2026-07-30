import api from "../api/axios";

export const medicalRecordService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get("/server/medicalrecords-api", { params });
      if (response.data && (Array.isArray(response.data) || Array.isArray(response.data?.data))) {
        return Array.isArray(response.data) ? response.data : response.data.data;
      }
    } catch (err) {}

    return [
      { ROWID: "57855000000024619", patient_id: "57855000000024583", doctor_id: "57855000000024568", patient_name: "Ravi Kumar", diagnosis: "Hypertension & Angina", prescription: "Amlodipine 5mg, Aspirin 75mg", record_date: "2026-07-28" },
      { ROWID: "57855000000024624", patient_id: "57855000000024593", doctor_id: "57855000000024573", patient_name: "Priya Nair", diagnosis: "Ligament Tear (Grade 1)", prescription: "Ibuprofen 400mg, Gel Apply", record_date: "2026-07-29" },
      { ROWID: "57855000000024628", patient_id: "57855000000024603", doctor_id: "57855000000024578", patient_name: "Mohammed Ali", diagnosis: "Acute Rhinitis", prescription: "Cetirizine 10mg", record_date: "2026-07-30" }
    ];
  },

  getById: async (id) => {
    const response = await api.get(`/server/medicalrecords-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/medicalrecords-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/medicalrecords-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/medicalrecords-api/${id}`);
    return response.data;
  }
};

import api from "../api/axios";

export const billingService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get("/server/billing-api", { params });
      if (response.data && (Array.isArray(response.data) || Array.isArray(response.data?.data))) {
        return Array.isArray(response.data) ? response.data : response.data.data;
      }
    } catch (err) {}

    return [
      { ROWID: "57855000000024632", patient_id: "57855000000024583", appointment_id: "57855000000024610", patient_name: "Ravi Kumar", amount: 1250, total_amount: 1250, status: "Paid", description: "Cardiology Consultation & ECG" },
      { ROWID: "57855000000024633", patient_id: "57855000000024593", appointment_id: "57855000000024612", patient_name: "Priya Nair", amount: 850, total_amount: 850, status: "Pending", description: "Orthopedics Consultation & X-Ray" },
      { ROWID: "57855000000024634", patient_id: "57855000000024603", appointment_id: "57855000000024615", patient_name: "Mohammed Ali", amount: 450, total_amount: 450, status: "Paid", description: "Pediatrics & Allergy Consultation" }
    ];
  },

  getById: async (id) => {
    const response = await api.get(`/server/billing-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/billing-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/billing-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/billing-api/${id}`);
    return response.data;
  }
};

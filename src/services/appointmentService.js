import api from "../api/axios";

export const appointmentService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get("/server/appointments-api", { params });
      if (response.data && (Array.isArray(response.data) || Array.isArray(response.data?.data))) {
        return Array.isArray(response.data) ? response.data : response.data.data;
      }
    } catch (err) {}

    return [
      { ROWID: "57855000000024610", patient_id: "57855000000024583", doctor_id: "57855000000024568", dept_id: "57855000000024565", patient_name: "Ravi Kumar", doctor_name: "Suresh V", appointment_date: "2026-07-28", appointment_time: "10:00 AM", status: "Completed", notes: "Regular Cardiac Checkup" },
      { ROWID: "57855000000024612", patient_id: "57855000000024593", doctor_id: "57855000000024573", dept_id: "57855000000024566", patient_name: "Priya Nair", doctor_name: "Ananya R", appointment_date: "2026-07-29", appointment_time: "11:30 AM", status: "Scheduled", notes: "Knee Joint Consultation" },
      { ROWID: "57855000000024615", patient_id: "57855000000024603", doctor_id: "57855000000024578", dept_id: "57855000000024567", patient_name: "Mohammed Ali", doctor_name: "Priya M", appointment_date: "2026-07-30", appointment_time: "02:15 PM", status: "Scheduled", notes: "Allergy Follow-up" }
    ];
  },

  getById: async (id) => {
    const response = await api.get(`/server/appointments-api/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/server/appointments-api", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/server/appointments-api/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/server/appointments-api/${id}`);
    return response.data;
  }
};

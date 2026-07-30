import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { appointmentService } from "../services/appointmentService";
import { staffService } from "../services/staffService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, Calendar as CalIcon, Clock, UserCheck } from "lucide-react";

export const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [aRes, sRes] = await Promise.allSettled([
        appointmentService.getAll(),
        staffService.getAll()
      ]);
      const apptItems = aRes.status === "fulfilled" ? (Array.isArray(aRes.value) ? aRes.value : aRes.value?.data || []) : [];
      const staffItems = sRes.status === "fulfilled" ? (Array.isArray(sRes.value) ? sRes.value : sRes.value?.data || []) : [];

      setAppointments(apptItems);
      setDoctors(staffItems.filter(s => String(s.role || "").toLowerCase().includes("doc")));
    } catch (err) {
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (appt = null) => {
    setSelectedAppointment(appt);
    if (appt) {
      setValue("patient_name", appt.patient_name);
      setValue("doctor_name", appt.doctor_name);
      setValue("appointment_date", appt.appointment_date);
      setValue("status", appt.status || "Scheduled");
      setValue("notes", appt.notes);
    } else {
      reset({ status: "Scheduled" });
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedAppointment) {
        await appointmentService.update(selectedAppointment.ROWID || selectedAppointment.id, data);
        toast.success("Appointment updated");
      } else {
        await appointmentService.create(data);
        toast.success("Appointment scheduled");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await appointmentService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Appointment cancelled and deleted");
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Failed to delete appointment");
    }
  };

  const columns = [
    {
      header: "Patient",
      accessorKey: "patient_name",
      render: (r) => <span className="font-semibold text-slate-800 dark:text-slate-200">{r.patient_name || "Patient"}</span>
    },
    {
      header: "Doctor",
      accessorKey: "doctor_name",
      render: (r) => <span className="text-slate-600 dark:text-slate-300">Dr. {r.doctor_name || "Unassigned"}</span>
    },
    {
      header: "Date & Time",
      accessorKey: "appointment_date",
      render: (r) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <CalIcon className="w-3.5 h-3.5 text-slate-400" />
          {r.appointment_date || "Today"}
        </div>
      )
    },
    {
      header: "Status",
      accessorKey: "status",
      render: (r) => {
        const s = (r.status || "Scheduled").toLowerCase();
        let style = "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400";
        if (s.includes("completed")) style = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400";
        if (s.includes("cancel")) style = "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400";
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${style}`}>
            {r.status || "Scheduled"}
          </span>
        );
      }
    },
    {
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleOpenModal(row)} className="p-1.5 text-slate-400 hover:text-teal-600">
            <Edit className="w-4 h-4" />
          </button>
          <button onClick={() => { setItemToDelete(row); setIsDeleteModalOpen(true); }} className="p-1.5 text-slate-400 hover:text-rose-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Appointments</h1>
          <p className="text-sm text-slate-500">Doctor schedules and patient booking ledger.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Appointment
        </button>
      </div>

      <Table
        columns={columns}
        data={appointments}
        isLoading={loading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedAppointment ? "Reschedule Appointment" : "Book New Appointment"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Patient Name</label>
            <input type="text" {...register("patient_name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Patient full name" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Assign Doctor</label>
            <input type="text" {...register("doctor_name")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Dr. Jane Smith" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Date</label>
              <input type="date" {...register("appointment_date")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Status</label>
              <select {...register("status")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl">
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Appointment" message="Are you sure you want to delete this appointment?" />
    </div>
  );
};

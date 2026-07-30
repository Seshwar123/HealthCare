import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { medicalRecordService } from "../services/medicalRecordService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, FileText, Download } from "lucide-react";

export const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await medicalRecordService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setRecords(items);
    } catch (err) {
      toast.error("Failed to load medical records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleOpenModal = (rec = null) => {
    setSelectedRecord(rec);
    if (rec) {
      setValue("patient_name", rec.patient_name);
      setValue("diagnosis", rec.diagnosis);
      setValue("prescription", rec.prescription);
      setValue("lab_results", rec.lab_results);
      setValue("record_date", rec.record_date);
    } else {
      reset({});
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedRecord) {
        await medicalRecordService.update(selectedRecord.ROWID || selectedRecord.id, data);
        toast.success("Medical record updated");
      } else {
        await medicalRecordService.create(data);
        toast.success("Medical record created");
      }
      setIsModalOpen(false);
      fetchRecords();
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await medicalRecordService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Medical record deleted");
      setIsDeleteModalOpen(false);
      fetchRecords();
    } catch (err) {
      toast.error("Failed to delete record");
    }
  };

  const columns = [
    {
      header: "Patient",
      accessorKey: "patient_name",
      render: (r) => <span className="font-semibold text-slate-800 dark:text-slate-200">{r.patient_name || "Patient"}</span>
    },
    { header: "Diagnosis", accessorKey: "diagnosis", render: (r) => r.diagnosis || "N/A" },
    { header: "Prescription", accessorKey: "prescription", render: (r) => r.prescription || "None" },
    { header: "Record Date", accessorKey: "record_date", render: (r) => r.record_date || "Today" },
    {
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => toast.success("Downloading PDF record...")} className="p-1.5 text-slate-400 hover:text-blue-600" title="Download PDF">
            <Download className="w-4 h-4" />
          </button>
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Medical Records</h1>
          <p className="text-sm text-slate-500">Patient clinical histories, lab reports & prescriptions.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Medical Record
        </button>
      </div>

      <Table columns={columns} data={records} isLoading={loading} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedRecord ? "Edit Medical Record" : "Create Clinical Entry"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Patient Name</label>
            <input type="text" {...register("patient_name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Patient name" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Diagnosis</label>
            <input type="text" {...register("diagnosis", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Acute Bronchitis" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Prescription</label>
            <textarea {...register("prescription")} rows={2} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Amoxicillin 500mg - 1 tablet 3x daily" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Medical Record" message="Are you sure you want to delete this clinical record?" />
    </div>
  );
};

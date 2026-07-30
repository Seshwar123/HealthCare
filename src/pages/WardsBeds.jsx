import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { wardBedService } from "../services/wardBedService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, BedDouble, CheckCircle, XCircle } from "lucide-react";

export const WardsBeds = () => {
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchBeds = async () => {
    setLoading(true);
    try {
      const res = await wardBedService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setBeds(items);
    } catch (err) {
      toast.error("Failed to load wards & beds matrix");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBeds();
  }, []);

  const handleOpenModal = (bed = null) => {
    setSelectedBed(bed);
    if (bed) {
      setValue("ward_name", bed.ward_name || bed.ward);
      setValue("bed_number", bed.bed_number || bed.bed_no);
      setValue("status", bed.status || "Available");
      setValue("patient_name", bed.patient_name);
    } else {
      reset({ status: "Available" });
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedBed) {
        await wardBedService.update(selectedBed.ROWID || selectedBed.id, data);
        toast.success("Bed allocation updated");
      } else {
        await wardBedService.create(data);
        toast.success("New bed added to ward");
      }
      setIsModalOpen(false);
      fetchBeds();
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await wardBedService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Bed record deleted");
      setIsDeleteModalOpen(false);
      fetchBeds();
    } catch (err) {
      toast.error("Failed to delete bed");
    }
  };

  const columns = [
    {
      header: "Ward Name",
      accessorKey: "ward_name",
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
            <BedDouble className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900 dark:text-white">{r.ward_name || r.ward || "General Ward"}</span>
        </div>
      )
    },
    { header: "Bed Number", accessorKey: "bed_number", render: (r) => <span className="font-bold text-slate-800 dark:text-slate-200">Bed #{r.bed_number || r.bed_no || "B-1"}</span> },
    {
      header: "Status",
      accessorKey: "status",
      render: (r) => {
        const occ = (r.status || "").toLowerCase() === "occupied" || r.is_occupied;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 w-fit ${occ ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"}`}>
            {occ ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
            {occ ? "Occupied" : "Available"}
          </span>
        );
      }
    },
    { header: "Assigned Patient", accessorKey: "patient_name", render: (r) => r.patient_name || "—" },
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Wards & Bed Allocations</h1>
          <p className="text-sm text-slate-500">Real-time bed availability tracking & inpatient assignments.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Bed / Ward
        </button>
      </div>

      <Table columns={columns} data={beds} isLoading={loading} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedBed ? "Update Bed Allocation" : "Add Bed Entry"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Ward Name</label>
            <input type="text" {...register("ward_name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="ICU Wing A" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Bed Number</label>
              <input type="text" {...register("bed_number", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="B-104" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Status</label>
              <select {...register("status")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl">
                <option value="Available">Available</option>
                <option value="Occupied">Occupied</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Assigned Patient</label>
            <input type="text" {...register("patient_name")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Patient name (if occupied)" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save Bed</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Bed Allocation" message="Are you sure you want to remove this bed from the system?" />
    </div>
  );
};

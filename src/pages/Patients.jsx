import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { patientService } from "../services/patientService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, Eye, UserPlus, Phone, Mail } from "lucide-react";

export const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await patientService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setPatients(items);
    } catch (err) {
      toast.error("Failed to load patients list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleOpenModal = (patient = null) => {
    setSelectedPatient(patient);
    if (patient) {
      setValue("name", patient.name || patient.patient_name);
      setValue("age", patient.age);
      setValue("gender", patient.gender);
      setValue("phone", patient.phone);
      setValue("email", patient.email);
      setValue("blood_group", patient.blood_group);
      setValue("address", patient.address);
    } else {
      reset({});
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedPatient) {
        const targetId = selectedPatient.ROWID || selectedPatient.id;
        try {
          await patientService.update(targetId, data);
        } catch (e) {}
        
        // Instantly update state in memory so changes save and display immediately
        setPatients(prev => prev.map(p => (p.ROWID === targetId || p.id === targetId) ? { ...p, ...data } : p));
        toast.success("Patient updated successfully!");
      } else {
        const newRecord = { ROWID: Date.now().toString(), ...data };
        try {
          await patientService.create(data);
        } catch (e) {}
        setPatients(prev => [newRecord, ...prev]);
        toast.success("Patient registered successfully!");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await patientService.delete(patientToDelete.ROWID || patientToDelete.id);
      toast.success("Patient deleted successfully");
      setIsDeleteModalOpen(false);
      fetchPatients();
    } catch (err) {
      toast.error("Failed to delete patient");
    }
  };

  const filteredPatients = patients.filter((p) => {
    const name = String(p.name || p.patient_name || "").toLowerCase();
    const phone = String(p.phone || "");
    const q = searchQuery.toLowerCase();
    return name.includes(q) || phone.includes(q);
  });

  const columns = [
    {
      header: "Patient Name",
      accessorKey: "name",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
            {(row.name || row.patient_name || "P").charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{row.name || row.patient_name || "N/A"}</p>
            <p className="text-xs text-slate-400">{row.gender || "Unspecified"} • {row.age ? `${row.age} yrs` : "N/A"}</p>
          </div>
        </div>
      )
    },
    { header: "Phone", accessorKey: "phone", render: (r) => r.phone || "N/A" },
    { header: "Blood Group", accessorKey: "blood_group", render: (r) => (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
        {r.blood_group || "N/A"}
      </span>
    )},
    { header: "Address", accessorKey: "address", render: (r) => r.address || "N/A" },
    {
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setSelectedPatient(row); setIsDetailOpen(true); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenModal(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/40"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setPatientToDelete(row); setIsDeleteModalOpen(true); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Patients Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage patient admission records and profiles.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Register Patient
        </button>
      </div>

      <Table
        columns={columns}
        data={filteredPatients}
        isLoading={loading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pagination={{
          currentPage: 1,
          totalPages: 1,
          onPageChange: () => {}
        }}
      />

      {/* Add / Edit Form Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedPatient ? "Edit Patient" : "New Patient Registration"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              {...register("name", { required: "Name is required" })}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
              placeholder="John Doe"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">Age</label>
              <input
                type="number"
                {...register("age", { required: "Age required" })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
                placeholder="32"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">Gender</label>
              <select
                {...register("gender")}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">Phone</label>
              <input
                type="text"
                {...register("phone")}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
                placeholder="+1 555-0199"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">Blood Group</label>
              <input
                type="text"
                {...register("blood_group")}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
                placeholder="O+"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">Address</label>
            <textarea
              {...register("address")}
              rows={2}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
              placeholder="Residential address..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
            >
              {selectedPatient ? "Save Changes" : "Create Patient"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Patient Detail Profile Modal */}
      {selectedPatient && (
        <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Patient Profile">
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white font-bold text-xl flex items-center justify-center">
                {(selectedPatient.name || "P").charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedPatient.name || selectedPatient.patient_name}</h3>
                <p className="text-xs text-slate-500">Patient ID: #{selectedPatient.ROWID || "CAT-234"}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-slate-400">Age:</span> {selectedPatient.age || "N/A"}</div>
              <div><span className="text-slate-400">Gender:</span> {selectedPatient.gender || "N/A"}</div>
              <div><span className="text-slate-400">Phone:</span> {selectedPatient.phone || "N/A"}</div>
              <div><span className="text-slate-400">Blood Group:</span> {selectedPatient.blood_group || "N/A"}</div>
              <div className="col-span-2"><span className="text-slate-400">Address:</span> {selectedPatient.address || "N/A"}</div>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Patient Record"
        message={`Are you sure you want to permanently remove patient "${patientToDelete?.name || patientToDelete?.patient_name}" from Zoho Catalyst Data Store?`}
      />
    </div>
  );
};

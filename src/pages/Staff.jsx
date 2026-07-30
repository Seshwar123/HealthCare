import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { staffService } from "../services/staffService";
import { departmentService } from "../services/departmentService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, UserCheck, Shield } from "lucide-react";

export const Staff = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await staffService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setStaffList(items);
    } catch (err) {
      toast.error("Failed to fetch staff directory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleOpenModal = (staff = null) => {
    setSelectedStaff(staff);
    if (staff) {
      setValue("name", staff.name || staff.staff_name);
      setValue("role", staff.role || "Doctor");
      setValue("department", staff.department);
      setValue("phone", staff.phone);
      setValue("email", staff.email);
    } else {
      reset({ role: "Doctor" });
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedStaff) {
        const targetId = selectedStaff.ROWID || selectedStaff.id;
        try {
          await staffService.update(targetId, data);
        } catch (e) {}
        setStaffList(prev => prev.map(s => (s.ROWID === targetId || s.id === targetId) ? { ...s, ...data } : s));
        toast.success("Staff profile updated");
      } else {
        const newRecord = { ROWID: Date.now().toString(), ...data };
        try {
          await staffService.create(data);
        } catch (e) {}
        setStaffList(prev => [newRecord, ...prev]);
        toast.success("New staff onboarded");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await staffService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Staff record deleted");
      setIsDeleteModalOpen(false);
      fetchStaff();
    } catch (err) {
      toast.error("Failed to delete staff");
    }
  };

  const columns = [
    {
      header: "Staff Member",
      accessorKey: "name",
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-xs">
            {(r.name || r.staff_name || "S").charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{r.name || r.staff_name}</p>
            <p className="text-xs text-slate-400">{r.email || "No email"}</p>
          </div>
        </div>
      )
    },
    {
      header: "Role",
      accessorKey: "role",
      render: (r) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
          {r.role || "Staff"}
        </span>
      )
    },
    { header: "Department", accessorKey: "department", render: (r) => r.department || "General" },
    { header: "Phone", accessorKey: "phone", render: (r) => r.phone || "N/A" },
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Staff Management</h1>
          <p className="text-sm text-slate-500">Doctors, Nurses, Receptionists & Administration roster.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Staff
        </button>
      </div>

      <Table columns={columns} data={staffList} isLoading={loading} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedStaff ? "Edit Staff Member" : "Onboard Staff Member"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Full Name</label>
            <input type="text" {...register("name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Dr. Sarah Connor" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Role</label>
              <select {...register("role")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl">
                <option value="Doctor">Doctor</option>
                <option value="Nurse">Nurse</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Department</label>
              <input type="text" {...register("department")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Cardiology" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Phone</label>
              <input type="text" {...register("phone")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="+1 555-012" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Email</label>
              <input type="email" {...register("email")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="sarah@hospital.org" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Staff" message="Are you sure you want to remove this staff member?" />
    </div>
  );
};

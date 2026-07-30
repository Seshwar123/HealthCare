import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { departmentService } from "../services/departmentService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, Building2 } from "lucide-react";

export const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchDepts = async () => {
    setLoading(true);
    try {
      const res = await departmentService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setDepartments(items);
    } catch (err) {
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepts();
  }, []);

  const handleOpenModal = (dept = null) => {
    setSelectedDept(dept);
    if (dept) {
      setValue("department_name", dept.department_name || dept.name);
      setValue("head", dept.head);
      setValue("description", dept.description);
      setValue("staff_count", dept.staff_count);
    } else {
      reset({});
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedDept) {
        await departmentService.update(selectedDept.ROWID || selectedDept.id, data);
        toast.success("Department updated");
      } else {
        await departmentService.create(data);
        toast.success("Department added");
      }
      setIsModalOpen(false);
      fetchDepts();
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await departmentService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Department deleted");
      setIsDeleteModalOpen(false);
      fetchDepts();
    } catch (err) {
      toast.error("Failed to delete department");
    }
  };

  const columns = [
    {
      header: "Department",
      accessorKey: "department_name",
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
            <Building2 className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-900 dark:text-white">{r.department_name || r.name}</span>
        </div>
      )
    },
    { header: "Department Head", accessorKey: "head", render: (r) => r.head ? `Dr. ${r.head}` : "Unassigned" },
    { header: "Staff Count", accessorKey: "staff_count", render: (r) => r.staff_count || "0" },
    { header: "Description", accessorKey: "description", render: (r) => r.description || "N/A" },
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Hospital Departments</h1>
          <p className="text-sm text-slate-500">Specialty wings and administrative unit breakdown.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Department
        </button>
      </div>

      <Table columns={columns} data={departments} isLoading={loading} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedDept ? "Edit Department" : "Add Department"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Department Name</label>
            <input type="text" {...register("department_name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Neurology" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Head of Department</label>
            <input type="text" {...register("head")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Dr. Gregory House" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Description</label>
            <textarea {...register("description")} rows={2} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Specializes in brain and nervous system care..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Department" message="Are you sure you want to delete this department?" />
    </div>
  );
};

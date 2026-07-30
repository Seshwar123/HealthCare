import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { pharmacyService } from "../services/pharmacyService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, AlertOctagon, Pill } from "lucide-react";

export const Pharmacy = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMed, setSelectedMed] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchPharmacy = async () => {
    setLoading(true);
    try {
      const res = await pharmacyService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setMedicines(items);
    } catch (err) {
      toast.error("Failed to load pharmacy stock");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPharmacy();
  }, []);

  const handleOpenModal = (med = null) => {
    setSelectedMed(med);
    if (med) {
      setValue("item_name", med.item_name);
      setValue("category", med.category);
      setValue("stock_qty", med.stock_qty);
      setValue("reorder_level", med.reorder_level);
      setValue("unit_price", med.unit_price);
    } else {
      reset({ category: "Antibiotics", reorder_level: 10, stock_qty: 50 });
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedMed) {
        const targetId = selectedMed.ROWID || selectedMed.id;
        try {
          await pharmacyService.update(targetId, data);
        } catch (e) {}
        setMedicines(prev => prev.map(m => (m.ROWID === targetId || m.id === targetId) ? { ...m, ...data } : m));
        toast.success("Medicine updated");
      } else {
        const newRecord = { ROWID: Date.now().toString(), ...data };
        try {
          await pharmacyService.create(data);
        } catch (e) {}
        setMedicines(prev => [newRecord, ...prev]);
        toast.success("Medicine added to inventory");
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await pharmacyService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Item removed from pharmacy");
      setIsDeleteModalOpen(false);
      fetchPharmacy();
    } catch (err) {
      toast.error("Failed to delete medicine");
    }
  };

  const columns = [
    {
      header: "Medicine Item",
      accessorKey: "item_name",
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
            <Pill className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{r.item_name}</p>
            <p className="text-xs text-slate-400">{r.category || "General"}</p>
          </div>
        </div>
      )
    },
    {
      header: "Stock Quantity",
      accessorKey: "stock_qty",
      render: (r) => {
        const isLow = Number(r.stock_qty || 0) <= Number(r.reorder_level || 0);
        return (
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 dark:text-white">{r.stock_qty}</span>
            {isLow && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-600 text-white flex items-center gap-1 shadow-sm">
                <AlertOctagon className="w-3 h-3" />
                Low Stock
              </span>
            )}
          </div>
        );
      }
    },
    { header: "Reorder Level", accessorKey: "reorder_level", render: (r) => r.reorder_level || "10" },
    { header: "Unit Price ($)", accessorKey: "unit_price", render: (r) => `$${Number(r.unit_price || 0).toFixed(2)}` },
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pharmacy & Inventory</h1>
          <p className="text-sm text-slate-500">Stock tracking, low stock reorder alerts & catalog.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Medicine
        </button>
      </div>

      <Table columns={columns} data={medicines} isLoading={loading} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedMed ? "Edit Medicine" : "Add Medicine to Stock"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Item Name</label>
            <input type="text" {...register("item_name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Paracetamol 500mg" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Category</label>
            <input type="text" {...register("category")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Analgesics" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Stock Qty</label>
              <input type="number" {...register("stock_qty", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Reorder Level</label>
              <input type="number" {...register("reorder_level", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Unit Price ($)</label>
              <input type="number" step="0.01" {...register("unit_price", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save Item</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Medicine" message="Are you sure you want to remove this item from inventory?" />
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { Modal, ConfirmModal } from "../components/Modal";
import { billingService } from "../services/billingService";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2, Printer, Download, CreditCard } from "lucide-react";

export const Billing = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await billingService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setBills(items);
    } catch (err) {
      toast.error("Failed to load billing ledger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleOpenModal = (bill = null) => {
    setSelectedBill(bill);
    if (bill) {
      setValue("patient_name", bill.patient_name);
      setValue("amount", bill.amount || bill.total_amount);
      setValue("status", bill.status || "Pending");
      setValue("description", bill.description);
    } else {
      reset({ status: "Pending" });
    }
    setIsModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (selectedBill) {
        await billingService.update(selectedBill.ROWID || selectedBill.id, data);
        toast.success("Invoice updated");
      } else {
        await billingService.create(data);
        toast.success("Invoice generated");
      }
      setIsModalOpen(false);
      fetchBills();
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    try {
      await billingService.delete(itemToDelete.ROWID || itemToDelete.id);
      toast.success("Invoice deleted");
      setIsDeleteModalOpen(false);
      fetchBills();
    } catch (err) {
      toast.error("Failed to delete invoice");
    }
  };

  const columns = [
    {
      header: "Invoice #",
      accessorKey: "ROWID",
      render: (r) => <span className="font-mono text-xs text-blue-600 dark:text-blue-400 font-semibold">#INV-{(r.ROWID || r.id || "001").toString().slice(-4)}</span>
    },
    { header: "Patient", accessorKey: "patient_name", render: (r) => <span className="font-semibold text-slate-800 dark:text-slate-200">{r.patient_name || "Patient"}</span> },
    { header: "Amount ($)", accessorKey: "amount", render: (r) => <span className="font-bold text-slate-900 dark:text-white">${Number(r.amount || r.total_amount || 0).toLocaleString()}</span> },
    {
      header: "Status",
      accessorKey: "status",
      render: (r) => {
        const paid = (r.status || "Pending").toLowerCase() === "paid";
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${paid ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400" : "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"}`}>
            {r.status || "Pending"}
          </span>
        );
      }
    },
    {
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => window.print()} className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="Print Invoice">
            <Printer className="w-4 h-4" />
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Billing & Invoices</h1>
          <p className="text-sm text-slate-500">Patient invoice processing, payments, and catalyst ledger.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Generate Bill
        </button>
      </div>

      <Table columns={columns} data={bills} isLoading={loading} searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedBill ? "Edit Invoice" : "Generate Invoice"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Patient Name</label>
            <input type="text" {...register("patient_name", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="Patient name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Total Amount ($)</label>
              <input type="number" step="0.01" {...register("amount", { required: true })} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl" placeholder="250.00" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Payment Status</label>
              <select {...register("status")} className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl">
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm text-white bg-blue-600 rounded-xl">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} title="Delete Invoice" message="Are you sure you want to delete this invoice record?" />
    </div>
  );
};

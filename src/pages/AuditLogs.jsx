import React, { useState } from "react";
import { Table } from "../components/Table";
import toast from "react-hot-toast";
import { ClipboardList, ShieldAlert } from "lucide-react";

export const AuditLogs = () => {
  const [logs] = useState([
    { id: 1, user: "admin", action: "PATIENT_REGISTERED", details: "Registered patient John Doe", timestamp: "2026-07-30 20:14:02" },
    { id: 2, user: "admin", action: "BILL_GENERATED", details: "Generated invoice #INV-4021 for $350", timestamp: "2026-07-30 19:42:15" },
    { id: 3, user: "dr_smith", action: "MEDICAL_RECORD_UPDATED", details: "Updated lab report diagnosis", timestamp: "2026-07-30 18:30:10" },
    { id: 4, user: "pharmacy_lead", action: "STOCK_UPDATE", details: "Updated Paracetamol stock qty to 120", timestamp: "2026-07-30 17:15:00" },
    { id: 5, user: "admin", action: "BED_ASSIGNED", details: "Assigned Bed B-102 to ICU patient", timestamp: "2026-07-30 15:10:45" },
  ]);

  const [searchQuery, setSearchQuery] = useState("");

  const exportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      ["User,Action,Details,Timestamp", ...logs.map(l => `${l.user},${l.action},"${l.details}",${l.timestamp}`)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "healthcare234_audit_logs.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported audit logs to CSV");
  };

  const columns = [
    { header: "User", accessorKey: "user", render: (r) => <span className="font-bold text-slate-800 dark:text-slate-200">@{r.user}</span> },
    {
      header: "Action",
      accessorKey: "action",
      render: (r) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
          {r.action}
        </span>
      )
    },
    { header: "Details", accessorKey: "details", render: (r) => r.details },
    { header: "Timestamp", accessorKey: "timestamp", render: (r) => <span className="text-xs text-slate-400 font-mono">{r.timestamp}</span> }
  ];

  const filteredLogs = logs.filter(l => l.user.toLowerCase().includes(searchQuery.toLowerCase()) || l.action.toLowerCase().includes(searchQuery.toLowerCase()) || l.details.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">System Audit Logs</h1>
        <p className="text-sm text-slate-500">Immutable security and user operation records.</p>
      </div>

      <Table columns={columns} data={filteredLogs} searchQuery={searchQuery} onSearchChange={setSearchQuery} onExportCSV={exportCSV} />
    </div>
  );
};

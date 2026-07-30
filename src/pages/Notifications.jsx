import React, { useState, useEffect } from "react";
import { Table } from "../components/Table";
import { notificationService } from "../services/notificationService";
import toast from "react-hot-toast";
import { Bell, Check, Trash2, RefreshCw } from "lucide-react";

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getAll();
      const items = Array.isArray(res) ? res : res?.data || [];
      setNotifications(items);
    } catch (err) {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      toast.success("Marked as read");
      fetchNotifications();
    } catch (err) {
      toast.error("Action failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      toast.success("Notification dismissed");
      fetchNotifications();
    } catch (err) {
      toast.error("Failed to delete notification");
    }
  };

  const columns = [
    {
      header: "Title",
      accessorKey: "title",
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{r.title || "Alert"}</p>
            <p className="text-xs text-slate-400">{r.message || r.description || "System alert"}</p>
          </div>
        </div>
      )
    },
    {
      header: "Priority",
      accessorKey: "priority",
      render: (r) => {
        const p = (r.priority || "Medium").toLowerCase();
        let bg = "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400";
        if (p === "high") bg = "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400";
        return <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${bg}`}>{r.priority || "Medium"}</span>;
      }
    },
    {
      header: "Status",
      accessorKey: "is_read",
      render: (r) => (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.is_read ? "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300" : "bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400"}`}>
          {r.is_read ? "Read" : "Unread"}
        </span>
      )
    },
    {
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          {!row.is_read && (
            <button onClick={() => handleMarkRead(row.ROWID || row.id)} className="p-1.5 text-slate-400 hover:text-teal-600" title="Mark as Read">
              <Check className="w-4 h-4" />
            </button>
          )}
          <button onClick={() => handleDelete(row.ROWID || row.id)} className="p-1.5 text-slate-400 hover:text-rose-600" title="Delete">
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications Inbox</h1>
          <p className="text-sm text-slate-500">System alerts, stock warnings, and appointment reminders.</p>
        </div>
        <button onClick={fetchNotifications} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-medium rounded-xl flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <Table columns={columns} data={notifications} isLoading={loading} />
    </div>
  );
};

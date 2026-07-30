import React from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import toast from "react-hot-toast";
import { User, Shield, Moon, Sun, Lock, Save } from "lucide-react";

export const Settings = () => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Account & System Settings</h1>
        <p className="text-sm text-slate-500">Manage user profile preferences, theme modes, and security configurations.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600" /> Profile Information
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Username</label>
            <input type="text" disabled value={user?.username || "Admin"} className="w-full px-3.5 py-2 text-sm bg-slate-100 dark:bg-slate-900 border rounded-xl dark:text-white opacity-70" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Role</label>
            <input type="text" disabled value={user?.role || "System Administrator"} className="w-full px-3.5 py-2 text-sm bg-slate-100 dark:bg-slate-900 border rounded-xl dark:text-white opacity-70" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Sun className="w-5 h-5 text-amber-500" /> Appearance Settings
        </h3>
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
          <div>
            <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">Dark Mode Theme</p>
            <p className="text-xs text-slate-500">Toggle dark/light glassmorphic visual interface</p>
          </div>
          <button
            onClick={toggleTheme}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20"
          >
            {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Lock className="w-5 h-5 text-teal-600" /> Security
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Current Password</label>
            <input type="password" placeholder="••••••••" className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">New Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Confirm New Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border rounded-xl" />
            </div>
          </div>
          <button
            onClick={() => toast.success("Password updated successfully")}
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-xl flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Password
          </button>
        </div>
      </div>
    </div>
  );
};

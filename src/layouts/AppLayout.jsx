import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { notificationService } from "../services/notificationService";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  CreditCard,
  Pill,
  Building2,
  UserCheck,
  BedDouble,
  Bell,
  ClipboardList,
  Settings,
  LogOut,
  Moon,
  Sun,
  Search,
  ChevronLeft,
  ChevronRight,
  Cross,
  User
} from "lucide-react";

export const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationsList, setNotificationsList] = useState([]);

  useEffect(() => {
    // Fetch notifications summary
    notificationService.getAll()
      .then((res) => {
        const items = Array.isArray(res) ? res : res?.data || [];
        setNotificationsList(items);
        const unread = items.filter(n => !n.is_read).length;
        setUnreadNotifications(unread);
      })
      .catch(() => setNotificationsList([]));
  }, [location.pathname]);

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/pharmacy", label: "Pharmacy", icon: Pill },
    { path: "/billing", label: "Billing", icon: CreditCard },
    { path: "/medical-records", label: "Medical Records", icon: FileText },
    { path: "/appointments", label: "Appointments", icon: Calendar },
    { path: "/staff", label: "Staff", icon: UserCheck },
    { path: "/patients", label: "Patients", icon: Users },
    { path: "/departments", label: "Departments", icon: Building2 },
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex transition-colors duration-200">
      {/* Responsive Sidebar */}
      <aside
        className={`${
          collapsed ? "w-20" : "w-64"
        } bg-white dark:bg-slate-800 border-r border-slate-200/80 dark:border-slate-700/60 transition-all duration-300 flex flex-col fixed inset-y-0 z-30`}
      >
        {/* Logo Section */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-700/60">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                <Cross className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-slate-900 dark:text-white tracking-tight">
                Health<span className="text-blue-600 dark:text-blue-400">Care</span>
              </span>
            </div>
          )}
          {collapsed && (
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold mx-auto">
              <Cross className="w-5 h-5" />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white"
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* Logout Button */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-700/60">
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${collapsed ? "md:ml-20" : "md:ml-64"} transition-all duration-300`}>
        {/* Top Navbar */}
        <header className="h-16 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-700/60 px-6 flex items-center justify-between sticky top-0 z-20">
          {/* Global Search */}
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search patients, staff, appointments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-900/50 border border-transparent rounded-xl focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 dark:text-white transition-all"
            />
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-800"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700/60 p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Notifications</h4>
                    <Link
                      to="/notifications"
                      onClick={() => setShowNotifications(false)}
                      className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notificationsList.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">No notifications</p>
                    ) : (
                      notificationsList.slice(0, 4).map((n, i) => (
                        <div key={i} className="p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl text-xs">
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{n.title || "Notification"}</p>
                          <p className="text-slate-500 dark:text-slate-400">{n.message || n.description || "System update"}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-700">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                {user?.username ? user.username.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user?.username || "Admin Staff"}</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 capitalize">{user?.role || "Healthcare Admin"}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

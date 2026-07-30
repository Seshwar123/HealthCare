import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Toaster } from "react-hot-toast";

import { ProtectedRoute } from "./routes/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";

import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Patients } from "./pages/Patients";
import { Appointments } from "./pages/Appointments";
import { Staff } from "./pages/Staff";
import { Departments } from "./pages/Departments";
import { MedicalRecords } from "./pages/MedicalRecords";
import { Billing } from "./pages/Billing";
import { Pharmacy } from "./pages/Pharmacy";
import { WardsBeds } from "./pages/WardsBeds";
import { Notifications } from "./pages/Notifications";
import { AuditLogs } from "./pages/AuditLogs";
import { Settings } from "./pages/Settings";

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <BrowserRouter>
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected SaaS Layout Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/pharmacy" element={<Pharmacy />} />
                      <Route path="/billing" element={<Billing />} />
                      <Route path="/medical-records" element={<MedicalRecords />} />
                      <Route path="/appointments" element={<Appointments />} />
                      <Route path="/staff" element={<Staff />} />
                      <Route path="/patients" element={<Patients />} />
                      <Route path="/departments" element={<Departments />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                  </AppLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

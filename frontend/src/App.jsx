import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import PublicLandingPage from './pages/auth/PublicLandingPage';
import LoginPage from './pages/auth/LoginPage';
import StudentRegistrationPage from './pages/auth/StudentRegistrationPage';
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import ReportIncidentPage from './pages/student/ReportIncidentPage';
import MyReportsPage from './pages/student/MyReportsPage';
import ReportDetailsPage from './pages/student/ReportDetailsPage';
import SafetyAwarenessPage from './pages/student/SafetyAwarenessPage';
import NotificationsPage from './pages/NotificationsPage';
import StaffDashboardPage from './pages/staff/StaffDashboardPage';
import ManageIncidentsPage from './pages/staff/ManageIncidentsPage';
import IncidentInvestigationPage from './pages/staff/IncidentInvestigationPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminIncidentsPage from './pages/admin/AdminIncidentsPage';
import AdminIncidentDetailsPage from './pages/admin/AdminIncidentDetailsPage';
import AnnouncementManagementPage from './pages/admin/AnnouncementManagementPage';
import AnalyticsReportsPage from './pages/admin/AnalyticsReportsPage';

function PlaceholderPage({ title, subtitle }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="font-display text-xl font-semibold text-[#142B4A]">{title}</h2>
      <p className="text-slate-600 mt-1 text-sm">{subtitle}</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<StudentRegistrationPage />} />

          {/* Student Module Routes (Phase 8) */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <DashboardLayout title="Student Dashboard">
                  <StudentDashboardPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/report"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <DashboardLayout title="Report an Incident">
                  <ReportIncidentPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-reports"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <DashboardLayout title="My Reports">
                  <MyReportsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/reports/:id"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <DashboardLayout title="Report Details">
                  <ReportDetailsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/safety-awareness"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <DashboardLayout title="Safety Awareness">
                  <SafetyAwarenessPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Shared Notifications */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRoles={['STUDENT', 'STAFF', 'ADMIN']}>
                <DashboardLayout title="Notifications">
                  <NotificationsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Staff Routes (Phase 9) */}
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STAFF']}>
                <DashboardLayout title="Staff / Faculty Dashboard">
                  <StaffDashboardPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/incidents"
            element={
              <ProtectedRoute allowedRoles={['STAFF']}>
                <DashboardLayout title="Manage Incidents">
                  <ManageIncidentsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/incidents/:id"
            element={
              <ProtectedRoute allowedRoles={['STAFF']}>
                <DashboardLayout title="Incident Investigation">
                  <IncidentInvestigationPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes (Phase 10) */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="Administrator Dashboard">
                  <AdminDashboardPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/incidents"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="Incident Management">
                  <AdminIncidentsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/incidents/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="Manage Incident">
                  <AdminIncidentDetailsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="User Management">
                  <UserManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="Announcement Management">
                  <AnnouncementManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout title="Analytics & Reports">
                  <AnalyticsReportsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

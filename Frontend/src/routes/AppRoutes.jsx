import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import ProtectedLayout from "../layouts/ProtectedLayout.jsx";
import Dashboard from "../pages/dashbord/Dashboard.jsx";
import Tickets from "../pages/tickets/Tickets.jsx";
import Users from "../pages/users/Users.jsx";
import Categories from "../pages/categories/Categories.jsx";
import Reports from "../pages/reports/Reports.jsx";
import Settings from "../pages/settings/Settings.jsx";
import ReopenRequests from "../pages/tickets/ReopenRequest.jsx";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route
              element={
                <ProtectedRoute allowedRoles={["Admin", "Support Agent"]} />
              }
            >
              <Route path="/users" element={<Users />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/reopen-requests" element={<ReopenRequests />} />;
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;


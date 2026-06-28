import { Routes, Route, Navigate } from "react-router-dom";
import { getRole } from "./utils/auth";

import Login from "./pages/Login";
import Children from "./pages/Children";
import Parents from "./pages/Parents";
import Vaccines from "./pages/Vaccines";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import Dashboard from "./pages/Dashboard";
import ViewerHome from "./pages/ViewerHome";
import Growth from "./pages/Growth";
import Reminders from "./pages/Reminders";
import Appointments from "./pages/Appointments";
import MapPage from "./pages/MapPage";

// PROTECTED ROUTE
function ProtectedRoute({ element, allowedRoles }) {
  const role = getRole();
  if (!role) return <Navigate to="/" />;
  if (!allowedRoles.includes(role)) return <Navigate to="/unauthorized" />;
  return element;
}

function App() {
  return (
    // ─── เพิ่ม Class นี้เพื่อให้ Dark Mode ครอบคลุมทั้งหน้าเว็บ ───
    <div className="min-h-screen bg-gray-50 text-gray-800 dark:bg-slate-900 dark:text-gray-200 transition-colors duration-300">
      <Routes>

        <Route path="/" element={<Login />} />

        {/* ADMIN ONLY */}
        <Route path="/dashboard" element={
          <ProtectedRoute element={<Dashboard />} allowedRoles={["admin"]} />
        } />
        <Route path="/users" element={
          <ProtectedRoute element={<Users />} allowedRoles={["admin"]} />
        } />

        {/* ADMIN + STAFF */}
        <Route path="/children" element={
          <ProtectedRoute element={<Children />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/parents" element={
          <ProtectedRoute element={<Parents />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/vaccines" element={
          <ProtectedRoute element={<Vaccines />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/reports" element={
          <ProtectedRoute element={<Reports />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/growth" element={
          <ProtectedRoute element={<Growth />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/reminders" element={
          <ProtectedRoute element={<Reminders />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/appointments" element={
          <ProtectedRoute element={<Appointments />} allowedRoles={["admin", "staff"]} />
        } />
        <Route path="/map" element={
          <ProtectedRoute element={<MapPage />} allowedRoles={["admin", "staff"]} />
        } />

        {/* VIEWER ONLY */}
        <Route path="/my-children" element={
          <ProtectedRoute element={<ViewerHome />} allowedRoles={["viewer"]} />
        } />

        {/* UNAUTHORIZED */}
        <Route path="/unauthorized" element={
          <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-900">
            <div className="bg-white dark:bg-slate-800 p-10 rounded-xl shadow text-center">
              <div className="text-6xl mb-4">🚫</div>
              <h1 className="text-2xl font-bold text-red-500 mb-2">ไม่มีสิทธิ์เข้าถึง</h1>
              <p className="text-gray-400 mb-6">คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
              <button
                onClick={() => window.location.href = "/"}
                className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700"
              >
                กลับหน้าหลัก
              </button>
            </div>
          </div>
        } />

      </Routes>
    </div>
  );
}

export default App;
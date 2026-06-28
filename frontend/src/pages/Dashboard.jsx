import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom"; // เพิ่มการ import Link
import Sidebar from "../components/Sidebar";
import { getUser } from "../utils/auth"; // เพิ่มเพื่อดึงชื่อ Admin
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const user = getUser();
  const [time, setTime] = useState(new Date()); // State สำหรับเวลา

  const [children, setChildren] = useState([]);
  const [parents, setParents] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [users, setUsers] = useState([]);
  const [pendingVaccines, setPendingVaccines] = useState([]);

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  // เรียกข้อมูลทั้งหมด
  useEffect(() => {
    fetchAll();
  }, []);

  // ตั้งเวลาให้เดินไปแบบ Real-time
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAll = async () => {
    try {
      const [c, p, v, u, pv] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/children", { headers }),
        axios.get("http://127.0.0.1:8000/api/parents", { headers }),
        axios.get("http://127.0.0.1:8000/api/vaccines", { headers }),
        axios.get("http://127.0.0.1:8000/api/users", { headers }),
        axios.get("http://127.0.0.1:8000/api/pending-vaccines", { headers }),
      ]);
      setChildren(c.data);
      setParents(p.data);
      setVaccines(v.data);
      setUsers(u.data);
      setPendingVaccines(pv.data);
    } catch (err) {
      console.error(err);
    }
  };

  const totalMale = children.filter((c) => c.gender === "male").length;
  const totalFemale = children.filter((c) => c.gender === "female").length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const staffCount = users.filter((u) => u.role === "staff").length;
  const viewerCount = users.filter((u) => u.role === "viewer").length;

  const genderData = [
    { name: "ชาย", value: totalMale },
    { name: "หญิง", value: totalFemale },
  ];

  const userRoleData = [
    { name: "Admin", value: adminCount },
    { name: "Staff", value: staffCount },
    { name: "ผู้ปกครอง", value: viewerCount },
  ];

  const weightData = children
    .filter((c) => c.weight)
    .map((c) => ({
      name: c.first_name,
      weight: parseFloat(c.weight),
      height: parseFloat(c.height),
    }));

  const COLORS = ["#3B82F6", "#EC4899"];
  const ROLE_COLORS = ["#EF4444", "#3B82F6", "#22C55E"];

  // เรียงเด็กล่าสุดตามวันที่สร้าง
  const recentChildren = [...children]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  // ฟังก์ชันจัดรูปแบบเวลา
  const formatTime = (date) => {
    return date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };
  const formatDate = (date) => {
    return date.toLocaleDateString("th-TH", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar />

      <div className="flex-1 p-8">
        {/* ─── HEADER: สวัสดี + เวลา ─── */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              สวัสดี, {user?.name || "Admin"} 👋
            </h1>
            <p className="text-gray-400 mt-1">{formatDate(time)}</p>
          </div>
          <div className="text-right bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
            <p className="text-xs text-gray-400 uppercase tracking-widest">เวลาปัจจุบัน</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white font-mono">
              {formatTime(time)}
            </p>
          </div>
        </div>

        {/* ─── STAT CARDS ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg shadow-blue-500/20 flex justify-between items-start">
            <div>
              <p className="text-blue-100 text-sm">เด็กทั้งหมด</p>
              <p className="text-5xl font-extrabold mt-2">{children.length}</p>
              <p className="text-sm text-blue-200 mt-2">ชาย {totalMale} | หญิง {totalFemale}</p>
            </div>
            <div className="text-5xl opacity-50">👶</div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-2xl shadow-lg shadow-emerald-500/20 flex justify-between items-start">
            <div>
              <p className="text-emerald-100 text-sm">ผู้ปกครอง</p>
              <p className="text-5xl font-extrabold mt-2">{parents.length}</p>
            </div>
            <div className="text-5xl opacity-50">👨‍👩‍👧</div>
          </div>
          <div className="bg-gradient-to-br from-amber-500 to-orange-500 text-white p-6 rounded-2xl shadow-lg shadow-amber-500/20 flex justify-between items-start">
            <div>
              <p className="text-amber-100 text-sm">วัคซีนรอฉีด</p>
              <p className="text-5xl font-extrabold mt-2">{pendingVaccines.length}</p>
            </div>
            <div className="text-5xl opacity-50">💉</div>
          </div>
          <div className="bg-gradient-to-br from-violet-500 to-purple-600 text-white p-6 rounded-2xl shadow-lg shadow-violet-500/20 flex justify-between items-start">
            <div>
              <p className="text-violet-100 text-sm">ผู้ใช้ระบบ</p>
              <p className="text-5xl font-extrabold mt-2">{users.length}</p>
            </div>
            <div className="text-5xl opacity-50">👤</div>
          </div>
        </div>

        {/* ─── QUICK ACTIONS (เพิ่มใหม่) ─── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link to="/children" className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-3 hover:shadow-md transition-all group">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">👶</div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-white text-sm">เพิ่มเด็ก</p>
              <p className="text-xs text-gray-400">ลงทะเบียนใหม่</p>
            </div>
          </Link>
          <Link to="/vaccines" className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-3 hover:shadow-md transition-all group">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">💉</div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-white text-sm">บันทึกวัคซีน</p>
              <p className="text-xs text-gray-400">เพิ่มประวัติ</p>
            </div>
          </Link>
          <Link to="/map" className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-3 hover:shadow-md transition-all group">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🗺️</div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-white text-sm">แผนที่ลงพื้นที่</p>
              <p className="text-xs text-gray-400">ดูตำแหน่งบ้าน</p>
            </div>
          </Link>
          <Link to="/reports" className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-3 hover:shadow-md transition-all group">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📊</div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-white text-sm">รายงาน</p>
              <p className="text-xs text-gray-400">Export PDF/Excel</p>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* ─── PIE CHARTS ─── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
            <h2 className="text-lg font-bold text-gray-700 dark:text-white mb-4">สัดส่วนเพศเด็ก</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={genderData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label>
                  {genderData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
            <h2 className="text-lg font-bold text-gray-700 dark:text-white mb-4">สัดส่วนผู้ใช้ระบบ</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={userRoleData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label>
                  {userRoleData.map((_, i) => (
                    <Cell key={i} fill={ROLE_COLORS[i % ROLE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ─── BAR CHART ─── */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-700 dark:text-white mb-4">น้ำหนัก / ส่วนสูงเด็ก</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weightData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="weight" fill="#3B82F6" name="น้ำหนัก (kg)" radius={[4, 4, 0]} />
              <Bar dataKey="height" fill="#22C55E" name="ส่วนสูง (cm)" radius={[4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ─── PENDING VACCINES ALERT ─── */}
          {pendingVaccines.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">⚠️</span>
                <h2 className="text-lg font-bold text-amber-700 dark:text-amber-400">แจ้งเตือนวัคซีนรอฉีด ({pendingVaccines.length})</h2>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {pendingVaccines.slice(0, 5).map((pv) => (
                  <div key={pv.id} className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-amber-100 dark:border-slate-700 flex justify-between items-center">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      <strong>{pv.child?.first_name}</strong> — {pv.vaccine?.name}
                    </span>
                    <span className="text-xs text-gray-400">{pv.next_due_date || "-"}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── RECENT ACTIVITY (เพิ่มใหม่) ─── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-5">
            <h2 className="text-lg font-bold text-gray-700 dark:text-white mb-4">🕐 ข้อมูลเด็กล่าสุด</h2>
            {recentChildren.length > 0 ? (
              <div className="space-y-3">
                {recentChildren.map((child) => (
                  <div key={child.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center font-bold">
                      {child.gender === "male" ? "👦" : "👧"}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 dark:text-white text-sm">{child.first_name} {child.last_name}</p>
                      <p className="text-xs text-gray-400">เพิ่มเมื่อ: {child.created_at?.split("T")[0]}</p>
                    </div>
                    {child.weight && (
                      <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400 px-2 py-1 rounded-md">
                        {child.weight} kg
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-300 dark:text-slate-600 text-sm text-center py-6">ยังไม่มีข้อมูลเด็ก</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { getRole, getUser } from "../utils/auth";
import toast from "react-hot-toast";

function Sidebar() {
  const role = getRole();
  const user = getUser();
  const location = useLocation();
  const [reminderCount, setReminderCount] = useState(0);

  // ─── State ───
  const [showProfile, setShowProfile] = useState(false);
  const [profileData, setProfileData] = useState({ name: "", email: "", password: "" });
  const [profileLoading, setProfileLoading] = useState(false);
  
  // 🌟 State สำหรับย่อ/ขยาย Sidebar
  const [isCollapsed, setIsCollapsed] = useState(false);

  // ─── State สำหรับ Dark Mode ───
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("darkMode");
    return savedMode ? JSON.parse(savedMode) : false;
  });

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", JSON.stringify(newMode));
  };

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://127.0.0.1:8000/api/reminders/summary", {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        });
        setReminderCount(res.data.total);
      } catch (err) { console.error(err); }
    };
    if (role === "admin" || role === "staff") fetchReminders();
  }, [role]);

  // Active state แบบใหม่ (มีเส้นขอบด้านขวา)
  const isActive = (path) =>
    location.pathname === path
      ? "bg-white/15 text-white font-semibold shadow-lg shadow-black/10 border-r-4 border-white/50"
      : "hover:bg-white/10 text-white/70 hover:text-white";

  // ─── ฟังก์ชันจัดการโปรไฟล์ ───
  const openProfileModal = () => {
    setProfileData({ name: user?.name || "", email: user?.email || "", password: "" });
    setShowProfile(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileData.name.trim() || !profileData.email.trim()) {
      toast.error("กรุณากรอกชื่อและอีเมล");
      return;
    }
    setProfileLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
      const updatePayload = { name: profileData.name, email: profileData.email, role: user.role };
      if (profileData.password) updatePayload.password = profileData.password;

      await axios.put(`http://127.0.0.1:8000/api/users/${user.id}`, updatePayload, { headers });
      
      const updatedUser = { ...user, name: profileData.name, email: profileData.email };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      toast.success("อัปเดตโปรไฟล์สำเร็จ!");
      setShowProfile(false);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาดในการอัปเดต");
    } finally {
      setProfileLoading(false);
    }
  };

  return (
    <>
      {/* ─── SIDEBAR (มี Logic ย่อ/ขยาย) ─── */}
      <div 
        className={`h-screen sticky top-0 p-4 flex flex-col overflow-y-auto shadow-2xl z-40 transition-all duration-300 bg-gradient-to-b from-blue-600 via-blue-700 to-indigo-800 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 text-white ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* ─── Header: โลโกโก + Dark Mode ─── */}
        <div className={`flex items-center ${isCollapsed ? "justify-center mb-6" : "justify-between mb-6 px-2"}`}>
          {!isCollapsed && <h1 className="text-xl font-black tracking-wide">ChildCare</h1>}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)} 
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 transition text-lg" 
              title={isCollapsed ? "ขยายเมนู" : "ย่อเมนู"}
            >
              {isCollapsed ? "≫" : "☰"}
            </button>
            
            {/* Toggle Switch (แก้ไขให้สวยงงาม) */}
            <button onClick={toggleDarkMode} className="relative w-14 h-7 rounded-full bg-white/20 dark:bg-indigo-500/30 transition-colors duration-300 focus:outline-none" title="เปลี่ยนธีม">
              <div className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center text-xs ${
                darkMode ? "translate-x-7" : "translate-x-0"
              }`}>
                {darkMode ? "🌙" : "☀️"}
              </div>
            </button>
          </div>
        </div>

        {/* ─── โปรไฟล์การ์ด ─── */}
        <div className="mb-6 bg-white/10 dark:bg-white/5 rounded-2xl p-4 border border-white/10 dark:border-slate-700/50 backdrop-blur-sm">
          <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}>
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-lg font-bold text-white shadow-md ring-2 ring-white/20 flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{user?.name}</p>
                <p className="text-xs text-blue-200 dark:text-slate-400 truncate">{user?.email}</p>
              </div>
            )}
            {!isCollapsed && (
              <button onClick={openProfileModal} className="p-1.5 rounded-lg hover:bg-white/10 transition text-sm flex-shrink-0" title="แก้ไขโปรไฟล์">⚙️</button>
            )}
          </div>
          {!isCollapsed && (
            <div className="mt-3">
              <span className={`text-[11px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                role === "admin" ? "bg-red-500/30 text-red-200" :
                role === "staff" ? "bg-blue-500/30 text-blue-200" :
                "bg-green-500/30 text-green-200"
              }`}>
                {role === "admin" && "👑 Admin"}
                {role === "staff" && "👨‍⚕️ Staff"}
                {role === "viewer" && "👨‍👩‍👧 ผู้ปกครอง"}
              </span>
            </div>
          )}
        </div>

        {/* ─── เมนูกลุ่ม ─── */}
        <ul className="space-y-6 flex-1 text-sm">
          
          {/* ADMIN MENU */}
          {role === "admin" && (
            <>
              <div>
                {!isCollapsed && <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 dark:text-slate-500 mb-2 px-3">เมนูหลัก</p>}
                <div className="space-y-1">
                  <Link to="/dashboard"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/dashboard")}`}>📊 {!isCollapsed && "Dashboard"}</li></Link>
                  <Link to="/children"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/children")}`}>👶 {!isCollapsed && "เด็ก"}</li></Link>
                  <Link to="/parents"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/parents")}`}>👨‍👩‍👧 {!isCollapsed && "ผู้ปกครอง"}</li></Link>
                  <Link to="/vaccines"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/vaccines")}`}>💉 {!isCollapsed && "วัคซีน"}</li></Link>
                  <Link to="/growth"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/growth")}`}>📏 {!isCollapsed && "การเติบโต"}</li></Link>
                </div>
              </div>

              <div>
                {!isCollapsed && <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 dark:text-slate-500 mb-2 px-3">ข้อมูลและรายงาน</p>}
                <div className="space-y-1">
                  <Link to="/reminders">
                    <li className={`p-2.5 px-3 rounded-xl cursor-pointer flex items-center transition-all ${isCollapsed ? "justify-center" : "justify-between"} ${isActive("/reminders")}`}>
                      {!isCollapsed ? <span>🔔 แจ้งเตือน</span> : <span className="text-lg">🔔</span>}
                      {!isCollapsed && reminderCount > 0 && (<span className="bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{reminderCount}</span>)}
                    </li>
                  </Link>
                  <Link to="/reports"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/reports")}`}>📈 {!isCollapsed && "รายงาน"}</li></Link>
                  <Link to="/map"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/map")}`}>🗺️ {!isCollapsed && "แผนที่"}</li></Link>
                </div>
              </div>

              <div>
                {!isCollapsed && <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 dark:text-slate-500 mb-2 px-3">ระบบ</p>}
                <Link to="/users"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/users")}`}>👤 {!isCollapsed && "จัดการ User"}</li></Link>
              </div>
            </>
          )}

          {/* STAFF MENU */}
          {role === "staff" && (
            <>
              <div>
                {!isCollapsed && <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 dark:text-slate-500 mb-2 px-3">งานหลัก</p>}
                <div className="space-y-1">
                  <Link to="/children"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/children")}`}>👶 {!isCollapsed && "บันทึกข้อมูลเด็ก"}</li></Link>
                  <Link to="/parents"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/parents")}`}>👨‍👩‍👧 {!isCollapsed && "ผู้ปกครอง"}</li></Link>
                  <Link to="/vaccines"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/vaccines")}`}>💉 {!isCollapsed && "ติดตามวัคซีน"}</li></Link>
                  <Link to="/growth"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/growth")}`}>📏 {!isCollapsed && "ติดตามการเติบโต"}</li></Link>
                  <Link to="/dashboard"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/dashboard")}`}>📊 {!isCollapsed && "Dashboard"}</li></Link>
                </div>
              </div>
              <div>
                {!isCollapsed && <p className="text-xs font-semibold uppercase tracking-wider text-blue-300 dark:text-slate-500 mb-2 px-3">เครื่องมือ</p>}
                <div className="space-y-1">
                  <Link to="/reminders">
                    <li className={`p-2.5 rounded-xl cursor-pointer flex items-center transition-all ${isCollapsed ? "justify-center" : "justify-between"} ${isActive("/reminders")}`}>
                      {!isCollapsed ? <span>🔔 แจ้งเตือน</span> : <span className="text-lg">🔔</span>}
                      {!isCollapsed && reminderCount > 0 && (<span className="bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">{reminderCount}</span>)}
                    </li>
                  </Link>
                  <Link to="/reports"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/reports")}`}>📈 {!isCollapsed && "รายงาน"}</li></Link>
                  <Link to="/map"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/map")}`}>🗺️ {!isCollapsed && "แผนที่ลงพื้นที่"}</li></Link>
                  <Link to="/appointments"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/appointments")}`}>📅 {!isCollapsed && "นัดหมาย"}</li></Link>
                </div>
              </div>
            </>
          )}

          {/* VIEWER MENU */}
          {role === "viewer" && (
            <Link to="/my-children"><li className={`p-2.5 rounded-xl cursor-pointer transition-all ${isCollapsed ? "flex justify-center" : ""} ${isActive("/my-children")}`}>👶 {!isCollapsed && "ข้อมูลบุตรของฉัน"}</li></Link>
          )}

        </ul>

        {/* ─── ด้านล่าง: ปุ่มขยาย + Logout ─── */}
        <div className="mt-auto pt-4 border-t border-white/10 dark:border-slate-700/50 space-y-2">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full py-2.5 rounded-xl text-sm font-medium text-blue-200 hover:text-white hover:bg-white/10 transition-all"
            title={isCollapsed ? "ขยายเมนู" : "ย่อเมนู"}
          >
            {isCollapsed ? "» ขยายเมนู" : "« ย่อเมนู"}
          </button>
          
          <button
            onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("user"); window.location.href = "/"; }}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-red-500/10 hover:bg-red-500 text-red-200 hover:text-white transition-all border border-red-500/30 hover:border-red-500"
          >
            ออกจากระบบ
          </button>
        </div>

      </div>

      {/* ─── POP-UP แก้ไขโปรไฟล์ ─── */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm z-50 flex justify-end" onClick={() => setShowProfile(false)}>
          <div 
            className="bg-white dark:bg-slate-800 w-96 h-full shadow-2xl p-6 overflow-y-auto text-gray-800 dark:text-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-8 border-b dark:border-slate-700 pb-4">
              <h2 className="text-2xl font-bold">ตั้งค่าโปรไฟล์</h2>
              <button onClick={() => setShowProfile(false)} className="text-gray-400 hover:text-gray-800 dark:hover:text-white text-2xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition">✕</button>
            </div>

            <div className="flex flex-col items-center mb-8">
              <div className="w-24 h-24 bg-blue-100 dark:bg-indigo-900 text-blue-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-4xl font-bold mb-3 ring-4 ring-blue-100 dark:ring-indigo-900/50">
                {profileData.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <p className="text-sm text-gray-500 dark:text-slate-400">บทบาท: <span className="font-bold text-gray-700 dark:text-gray-200">{role === "admin" ? "Admin" : role === "staff" ? "Staff" : "ผู้ปกครอง"}</span></p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-slate-300">ชื่อ-นามสกุล</label>
                <input type="text" value={profileData.name} onChange={(e) => setProfileData({ ...profileData, name: e.target.value })} className="w-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-slate-300">อีเมล</label>
                <input type="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} className="w-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-slate-300">รหัสผ่านใหม่ <span className="text-gray-400 dark:text-slate-500 font-normal text-xs">(ไม่ต้องกรอกถ้าไม่เปลี่ยน)</span></label>
                <input type="password" placeholder="••••••••" value={profileData.password} onChange={(e) => setProfileData({ ...profileData, password: e.target.value })} className="w-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
              </div>
              <button type="submit" disabled={profileLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50">
                {profileLoading ? "กำลังบันทึก..." : "💾 บันทึกข้อมูล"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
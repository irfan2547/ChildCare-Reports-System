import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";
import { isAdmin, getUser } from "../utils/auth";

function Users() {

  const currentUser = getUser(); // ดึงข้อมูล Admin คนปัจจุบัน
  const [users, setUsers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff", // ค่า default เป็น staff
  });

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  useEffect(() => {
    if (!isAdmin()) {
      window.location.href = "/children";
    } else {
      fetchUsers();
    }
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/users", { headers });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "กรุณากรอกชื่อ";
    if (!formData.email.trim()) newErrors.email = "กรุณากรอกอีเมล";
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง";
    if (!editId && !formData.password) newErrors.password = "กรุณากรอกรหัสผ่าน";
    if (!editId && formData.password.length < 6)
      newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("กรุณากรอกข้อมูลให้ถูกต้อง");
      return;
    }

    setLoading(true);
    try {
      if (editId) {
        const updateData = { name: formData.name, email: formData.email, role: formData.role };
        await axios.put(`http://127.0.0.1:8000/api/users/${editId}`, updateData, { headers });
        toast.success("อัปเดตสิทธิ์ผู้ใช้สำเร็จ!");
        setEditId(null);
      } else {
        await axios.post("http://127.0.0.1:8000/api/users", formData, { headers });
        toast.success("เพิ่ม User สำเร็จ!");
      }
      fetchUsers();
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const editUser = (user) => {
    setEditId(user.id);
    setFormData({ name: user.name, email: user.email, password: "", role: user.role });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteUser = async (id) => {
    // 🛡️ ป้องกันไม่ให้ Admin ลบตัวเอง
    if (currentUser && id === currentUser.id) {
      toast.error("ระบบไม่อนุญาตให้ลบบัญชีผู้ดูแลระบบตัวเอง");
      return;
    }

    if (!window.confirm("ยืนยันการลบ User?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/users/${id}`, { headers });
      toast.success("ลบ User สำเร็จ!");
      fetchUsers();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", password: "", role: "staff" });
    setErrors({});
    setEditId(null);
  };

  const roleColor = (role) => {
    if (role === "admin") return "bg-red-100 text-red-700";
    if (role === "staff") return "bg-blue-100 text-blue-700";
    return "bg-green-100 text-green-700";
  };

  const roleLabel = (role) => {
    if (role === "admin") return "👑 Admin";
    if (role === "staff") return "👨‍⚕️ Staff";
    return "👨‍👩‍👧 ผู้ปกครอง";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">👤 จัดการผู้ใช้ระบบ</h1>
          <p className="text-gray-400 mt-1">เพิ่ม แก้ไข ลบ และปรับสิทธิ์ผู้ใช้งาน (Admin เท่านั้น)</p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          {["admin", "staff", "viewer"].map((role) => (
            <div key={role} className={`p-6 rounded-2xl shadow-lg text-white ${
              role === "admin" ? "bg-gradient-to-r from-red-500 to-red-600" :
              role === "staff" ? "bg-gradient-to-r from-blue-500 to-blue-600" :
              "bg-gradient-to-r from-green-500 to-green-600"
            }`}>
              <p className="text-sm opacity-90">{roleLabel(role)}</p>
              <p className="text-5xl font-bold mt-2">
                {users.filter((u) => u.role === role).length}
              </p>
            </div>
          ))}
        </div>

        {/* FORM */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-700 mb-5">
            {editId ? "✏️ แก้ไขสิทธิ์การใช้งาน" : "➕ เพิ่มผู้ใช้งานใหม่"}
          </h2>

          {/* กล่องแจ้งเตือนสำหรับ Admin */}
          <div className="bg-blue-50 border border-blue-200 text-blue-800 text-sm rounded-xl p-4 mb-6 flex gap-3">
            <span className="text-xl flex-shrink-0">🛡️</span>
            <p>
              <span className="font-bold">หมายเหตุ:</span> การสร้างบัญชีผู้ดูแลระบบ (Admin) ใหม่ 
              จะต้องทำผ่านฐานข้อมูลโดยตรงเท่านั้น เพื่อความปลอดภัยสูงสุดของระบบ
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">

            <div>
              <label className="text-sm text-gray-500 mb-1 block">ชื่อ-นามสกุล *</label>
              <input
                type="text"
                name="name"
                placeholder="ชื่อ-นามสกุล"
                value={formData.name}
                onChange={handleChange}
                className={`border p-3 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-400 transition ${
                  errors.name ? "border-red-400 bg-red-50" : "border-gray-200"
                }`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="text-sm text-gray-500 mb-1 block">อีเมล *</label>
              <input
                type="email"
                name="email"
                placeholder="email@example.com"
                value={formData.email}
                onChange={handleChange}
                className={`border p-3 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-400 transition ${
                  errors.email ? "border-red-400 bg-red-50" : "border-gray-200"
                }`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {!editId && (
              <div>
                <label className="text-sm text-gray-500 mb-1 block">รหัสผ่าน *</label>
                <input
                  type="password"
                  name="password"
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  value={formData.password}
                  onChange={handleChange}
                  className={`border p-3 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-400 transition ${
                    errors.password ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>
            )}

            {/* 🛡️ Dropdown ปลอดภัย: ไม่มีตัวเลือก Admin */}
            <div>
              <label className="text-sm text-gray-500 mb-1 block">สิทธิ์การใช้งาน *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="border border-gray-200 p-3 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-white"
              >
                <option value="staff">👨‍⚕️ Staff (เจ้าหน้าที่)</option>
                <option value="viewer">👨‍👩‍👧 ผู้ปกครอง</option>
              </select>
              <p className="text-gray-400 text-xs mt-1">* หากต้องการเพิ่ม Admin กรุณาติดต่อผู้พัฒนาระบบ</p>
            </div>

            <div className="col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 font-semibold shadow-sm transition"
              >
                {loading ? "กำลังบันทึก..." : editId ? "✏️ อัปเดตข้อมูล" : "➕ เพิ่ม User"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-100 text-gray-600 p-3 rounded-xl hover:bg-gray-200 font-semibold transition"
                >
                  ยกเลิก
                </button>
              )}
            </div>

          </form>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-700 mb-4">
            รายการผู้ใช้ทั้งหมด ({users.length} คน)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm">
                  <th className="p-3 text-left">ชื่อ</th>
                  <th className="p-3 text-left">อีเมล</th>
                  <th className="p-3 text-left">สิทธิ์</th>
                  <th className="p-3 text-left">สร้างเมื่อ</th>
                  <th className="p-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition">
                    <td className="p-3 font-medium text-gray-800">{user.name}</td>
                    <td className="p-3 text-gray-500">{user.email}</td>
                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${roleColor(user.role)}`}>
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400 text-sm">
                      {user.created_at?.split("T")[0]}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => editUser(user)}
                          className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 px-3 py-1.5 rounded-lg text-sm font-semibold transition"
                        >
                          ✏️ แก้ไข
                        </button>
                        
                        {/* ซ่อนปุ่มลบ ถ้าเป็นบัญชี Admin เพื่อความปลอดภัย */}
                        {user.role !== "admin" ? (
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1.5 rounded-lg text-sm font-semibold transition"
                          >
                            🗑️ ลบ
                          </button>
                        ) : (
                          <div className="px-3 py-1.5 text-xs text-gray-300 font-semibold" title="ไม่สามารถลบผู้ดูแลระบบได้">
                            ล็อค 🔒
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Users;
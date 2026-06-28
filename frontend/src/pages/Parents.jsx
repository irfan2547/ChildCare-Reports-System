import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";

function Parents() {

  const [parents, setParents] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    address: "",
  });

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    } else {
      fetchParents();
    }
  }, []);

  const fetchParents = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/parents", { headers });
      setParents(res.data);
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
    if (!formData.first_name.trim()) newErrors.first_name = "กรุณากรอกชื่อ";
    if (!formData.last_name.trim()) newErrors.last_name = "กรุณากรอกนามสกุล";
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง";
    if (formData.phone && !/^[0-9]{9,10}$/.test(formData.phone))
      newErrors.phone = "เบอร์โทรต้องเป็นตัวเลข 9-10 หลัก";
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
        await axios.put(`http://127.0.0.1:8000/api/parents/${editId}`, formData, { headers });
        toast.success("อัปเดตข้อมูลสำเร็จ!");
        setEditId(null);
      } else {
        await axios.post("http://127.0.0.1:8000/api/parents", formData, { headers });
        toast.success("เพิ่มผู้ปกครองสำเร็จ!");
      }
      fetchParents();
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const editParent = (parent) => {
    setEditId(parent.id);
    setFormData({
      first_name: parent.first_name,
      last_name: parent.last_name,
      phone: parent.phone || "",
      email: parent.email || "",
      address: parent.address || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteParent = async (id) => {
    if (!window.confirm("ยืนยันการลบข้อมูล?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/parents/${id}`, { headers });
      toast.success("ลบข้อมูลสำเร็จ!");
      fetchParents();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const resetForm = () => {
    setFormData({ first_name: "", last_name: "", phone: "", email: "", address: "" });
    setErrors({});
    setEditId(null);
  };

  const filteredParents = parents.filter((p) =>
    `${p.first_name} ${p.last_name}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">👨‍👩‍👧 ข้อมูลผู้ปกครอง</h1>
          <p className="text-gray-400 mt-1">จัดการข้อมูลผู้ปกครองในระบบ</p>
        </div>

        {/* STAT */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-2xl shadow-lg">
            <p className="text-green-100 text-sm">ผู้ปกครองทั้งหมด</p>
            <p className="text-5xl font-bold mt-2">{parents.length}</p>
          </div>
          <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white p-6 rounded-2xl shadow-lg">
            <p className="text-teal-100 text-sm">มีบุตรในระบบ</p>
            <p className="text-5xl font-bold mt-2">
              {parents.filter((p) => p.children?.length > 0).length}
            </p>
          </div>
          <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-6 rounded-2xl shadow-lg">
            <p className="text-indigo-100 text-sm">บุตรเฉลี่ยต่อครอบครัว</p>
            <p className="text-5xl font-bold mt-2">
              {parents.length > 0
                ? (parents.reduce((sum, p) => sum + (p.children?.length || 0), 0) / parents.length).toFixed(1)
                : 0}
            </p>
          </div>
        </div>

        {/* FORM */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-700 mb-5">
            {editId ? "✏️ แก้ไขข้อมูลผู้ปกครอง" : "➕ เพิ่มผู้ปกครอง"}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">

            <div>
              <label className="text-sm text-gray-500 mb-1 block">ชื่อ *</label>
              <input
                type="text"
                name="first_name"
                placeholder="ชื่อ"
                value={formData.first_name}
                onChange={handleChange}
                className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  errors.first_name ? "border-red-400 bg-red-50" : "border-gray-200"
                }`}
              />
              {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
            </div>

            <div>
              <label className="text-sm text-gray-500 mb-1 block">นามสกุล *</label>
              <input
                type="text"
                name="last_name"
                placeholder="นามสกุล"
                value={formData.last_name}
                onChange={handleChange}
                className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  errors.last_name ? "border-red-400 bg-red-50" : "border-gray-200"
                }`}
              />
              {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
            </div>

            <div>
              <label className="text-sm text-gray-500 mb-1 block">เบอร์โทร</label>
              <input
                type="text"
                name="phone"
                placeholder="0812345678"
                value={formData.phone}
                onChange={handleChange}
                className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  errors.phone ? "border-red-400 bg-red-50" : "border-gray-200"
                }`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="text-sm text-gray-500 mb-1 block">อีเมล</label>
              <input
                type="email"
                name="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={handleChange}
                className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  errors.email ? "border-red-400 bg-red-50" : "border-gray-200"
                }`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="col-span-2">
              <label className="text-sm text-gray-500 mb-1 block">ที่อยู่</label>
              <textarea
                name="address"
                placeholder="ที่อยู่"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <div className="col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
              >
                {loading ? "กำลังบันทึก..." : editId ? "✏️ อัปเดต" : "➕ เพิ่มผู้ปกครอง"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-200 text-gray-600 p-3 rounded-lg hover:bg-gray-300 font-semibold"
                >
                  ยกเลิก
                </button>
              )}
            </div>

          </form>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-700">รายการผู้ปกครอง</h2>
            <input
              type="text"
              placeholder="🔍 ค้นหาชื่อ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 p-3 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm">
                  <th className="p-3 text-left">ชื่อ-นามสกุล</th>
                  <th className="p-3 text-left">เบอร์โทร</th>
                  <th className="p-3 text-left">อีเมล</th>
                  <th className="p-3 text-left">ที่อยู่</th>
                  <th className="p-3 text-left">บุตร</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredParents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-300 py-10">ไม่มีข้อมูล</td>
                  </tr>
                ) : (
                  filteredParents.map((parent) => (
                    <tr key={parent.id} className="hover:bg-gray-50 transition">
                      <td className="p-3 font-medium">
                        {parent.first_name} {parent.last_name}
                      </td>
                      <td className="p-3">{parent.phone || "-"}</td>
                      <td className="p-3">{parent.email || "-"}</td>
                      <td className="p-3 text-sm text-gray-500">{parent.address || "-"}</td>
                      <td className="p-3">
                        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-semibold">
                          {parent.children?.length || 0} คน
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editParent(parent)}
                            className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-lg text-sm font-medium"
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            onClick={() => deleteParent(parent.id)}
                            className="bg-red-400 hover:bg-red-500 text-white px-3 py-1 rounded-lg text-sm font-medium"
                          >
                            🗑️ ลบ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Parents;
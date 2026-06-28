import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import LocationPicker from "../components/LocationPicker";
import toast from "react-hot-toast";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

function Children() {

  const [children, setChildren] = useState([]);
  const [parents, setParents] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    parent_id: "",
    first_name: "",
    last_name: "",
    birth_date: "",
    gender: "",
    weight: "",
    height: "",
    address: "",
    latitude: "",
    longitude: "",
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
      fetchChildren();
      fetchParents();
    }
  }, []);

  const fetchChildren = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/children", { headers });
      setChildren(res.data);
    } catch (err) {
      console.error(err);
    }
  };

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
    if (!formData.gender) newErrors.gender = "กรุณาเลือกเพศ";
    if (formData.weight && isNaN(formData.weight)) newErrors.weight = "น้ำหนักต้องเป็นตัวเลข";
    if (formData.height && isNaN(formData.height)) newErrors.height = "ส่วนสูงต้องเป็นตัวเลข";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    setLoading(true);
    try {
      if (editId) {
        await axios.put(`http://127.0.0.1:8000/api/children/${editId}`, formData, { headers });
        toast.success("อัปเดตข้อมูลสำเร็จ!");
        setEditId(null);
      } else {
        await axios.post("http://127.0.0.1:8000/api/children", formData, { headers });
        toast.success("เพิ่มข้อมูลเด็กสำเร็จ!");
      }
      fetchChildren();
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const deleteChild = async (id) => {
    if (!window.confirm("ยืนยันการลบข้อมูล?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/children/${id}`, { headers });
      toast.success("ลบข้อมูลสำเร็จ!");
      fetchChildren();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const editChild = (child) => {
    setEditId(child.id);
    setFormData({
      parent_id: child.parent_id || "",
      first_name: child.first_name,
      last_name: child.last_name,
      birth_date: child.birth_date || "",
      gender: child.gender,
      weight: child.weight || "",
      height: child.height || "",
      address: child.address || "",
      latitude: child.latitude || "",
      longitude: child.longitude || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({
      parent_id: "", first_name: "", last_name: "",
      birth_date: "", gender: "", weight: "", height: "", address: "",
      latitude: "",
      longitude: "",
    });
    setErrors({});
    setEditId(null);
  };

  const filteredChildren = children.filter((c) =>
    c.first_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalChildren = children.length;
  const totalMale = children.filter((c) => c.gender === "male").length;
  const totalFemale = children.filter((c) => c.gender === "female").length;

  const chartData = [
    { name: "ชาย", value: totalMale },
    { name: "หญิง", value: totalFemale },
  ];
  const COLORS = ["#3B82F6", "#EC4899"];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">👶 ข้อมูลเด็ก</h1>
          <p className="text-gray-400 mt-1">จัดการข้อมูลเด็กในระบบ</p>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg">
            <p className="text-blue-100 text-sm">เด็กทั้งหมด</p>
            <p className="text-5xl font-bold mt-2">{totalChildren}</p>
          </div>
          <div className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white p-6 rounded-2xl shadow-lg">
            <p className="text-cyan-100 text-sm">เพศชาย</p>
            <p className="text-5xl font-bold mt-2">{totalMale}</p>
          </div>
          <div className="bg-gradient-to-r from-pink-500 to-pink-600 text-white p-6 rounded-2xl shadow-lg">
            <p className="text-pink-100 text-sm">เพศหญิง</p>
            <p className="text-5xl font-bold mt-2">{totalFemale}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">

          {/* FORM */}
          <div className="col-span-2 bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-700 mb-5">
              {editId ? "✏️ แก้ไขข้อมูลเด็ก" : "➕ เพิ่มข้อมูลเด็ก"}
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
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.first_name ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errors.first_name && (
                  <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">นามสกุล *</label>
                <input
                  type="text"
                  name="last_name"
                  placeholder="นามสกุล"
                  value={formData.last_name}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.last_name ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errors.last_name && (
                  <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">วันเกิด</label>
                <input
                  type="date"
                  name="birth_date"
                  value={formData.birth_date}
                  onChange={handleChange}
                  className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">เพศ *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.gender ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                >
                  <option value="">เลือกเพศ</option>
                  <option value="male">ชาย</option>
                  <option value="female">หญิง</option>
                </select>
                {errors.gender && (
                  <p className="text-red-500 text-xs mt-1">{errors.gender}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">น้ำหนัก (kg)</label>
                <input
                  type="number"
                  name="weight"
                  placeholder="น้ำหนัก"
                  value={formData.weight}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.weight ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errors.weight && (
                  <p className="text-red-500 text-xs mt-1">{errors.weight}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">ส่วนสูง (cm)</label>
                <input
                  type="number"
                  name="height"
                  placeholder="ส่วนสูง"
                  value={formData.height}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.height ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errors.height && (
                  <p className="text-red-500 text-xs mt-1">{errors.height}</p>
                )}
              </div>

              <div className="col-span-2">
                <label className="text-sm text-gray-500 mb-1 block">ผู้ปกครอง</label>
                <select
                  name="parent_id"
                  value={formData.parent_id}
                  onChange={handleChange}
                  className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">เลือกผู้ปกครอง (ไม่บังคับ)</option>
                  {parents.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.first_name} {p.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-sm text-gray-500 mb-1 block">ที่อยู่</label>
                <input
                  type="text"
                  name="address"
                  placeholder="เช่น 44 หมู่ 2 ต.บางพระ อ.เมือง จ.ประจวบฯ"
                  value={formData.address}
                  onChange={handleChange}
                  className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* ─── LocationPicker ─── */}
              <div className="col-span-2">
                <label className="text-sm text-gray-500 mb-1 block">📍 ตำแหน่งบนแผนที่</label>
                <LocationPicker
                  latitude={formData.latitude}
                  longitude={formData.longitude}
                  address={formData.address}
                  onChange={(coords) => setFormData((prev) => ({ ...prev, ...coords }))}
                />
              </div>

              <div className="col-span-2 flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
                >
                  {loading ? "กำลังบันทึก..." : editId ? "✏️ อัปเดต" : "➕ เพิ่มเด็ก"}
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

          {/* PIE CHART */}
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-700 mb-4">สัดส่วนเพศ</h2>
            {totalChildren > 0 ? (
              <PieChart width={200} height={200}>
                <Pie data={chartData} cx={100} cy={90} outerRadius={70} dataKey="value" label>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : (
              <div className="flex items-center justify-center h-40 text-gray-300">
                ยังไม่มีข้อมูล
              </div>
            )}
          </div>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-700">รายการเด็ก</h2>
            <input
              type="text"
              placeholder="🔍 ค้นหาชื่อ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 p-3 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm">
                  <th className="p-3 text-left">ID</th>
                  <th className="p-3 text-left">ชื่อ-นามสกุล</th>
                  <th className="p-3 text-left">เพศ</th>
                  <th className="p-3 text-left">น้ำหนัก</th>
                  <th className="p-3 text-left">ส่วนสูง</th>
                  <th className="p-3 text-left">ผู้ปกครอง</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredChildren.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-gray-300 py-10">
                      ไม่มีข้อมูล
                    </td>
                  </tr>
                ) : (
                  filteredChildren.map((child) => (
                    <tr key={child.id} className="hover:bg-gray-50 transition">
                      <td className="p-3 text-gray-400 text-sm">{child.id}</td>
                      <td className="p-3 font-medium">
                        {child.gender === "male" ? "👦" : "👧"}{" "}
                        {child.first_name} {child.last_name}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          child.gender === "male"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-pink-100 text-pink-600"
                        }`}>
                          {child.gender === "male" ? "ชาย" : "หญิง"}
                        </span>
                      </td>
                      <td className="p-3">{child.weight ? `${child.weight} kg` : "-"}</td>
                      <td className="p-3">{child.height ? `${child.height} cm` : "-"}</td>
                      <td className="p-3">{child.parent_name || "-"}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editChild(child)}
                            className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-lg text-sm font-medium"
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            onClick={() => deleteChild(child.id)}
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

export default Children;
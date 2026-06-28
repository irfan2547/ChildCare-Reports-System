import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  Legend, ResponsiveContainer, CartesianGrid,
} from "recharts";

function Growth() {

  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState("");
  const [records, setRecords] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    child_id: "",
    recorded_date: "",
    weight: "",
    height: "",
    head_circumference: "",
    notes: "",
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

  const fetchGrowthRecords = async (childId) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/children/${childId}/growth`,
        { headers }
      );
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChildSelect = (e) => {
    const childId = e.target.value;
    setSelectedChild(childId);
    setFormData({ ...formData, child_id: childId });
    if (childId) fetchGrowthRecords(childId);
    else setRecords([]);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.child_id) newErrors.child_id = "กรุณาเลือกเด็ก";
    if (!formData.recorded_date) newErrors.recorded_date = "กรุณาเลือกวันที่";
    if (!formData.weight && !formData.height)
      newErrors.weight = "กรุณากรอกน้ำหนักหรือส่วนสูงอย่างน้อย 1 ค่า";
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
        await axios.put(
          `http://127.0.0.1:8000/api/growth-records/${editId}`,
          formData,
          { headers }
        );
        toast.success("อัปเดตข้อมูลสำเร็จ!");
        setEditId(null);
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/growth-records",
          formData,
          { headers }
        );
        toast.success("บันทึกข้อมูลการเติบโตสำเร็จ!");
      }
      fetchGrowthRecords(selectedChild);
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const editRecord = (record) => {
    setEditId(record.id);
    setFormData({
      child_id: record.child_id,
      recorded_date: record.recorded_date,
      weight: record.weight || "",
      height: record.height || "",
      head_circumference: record.head_circumference || "",
      notes: record.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("ยืนยันการลบข้อมูล?")) return;
    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/growth-records/${id}`,
        { headers }
      );
      toast.success("ลบข้อมูลสำเร็จ!");
      fetchGrowthRecords(selectedChild);
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const resetForm = () => {
    setFormData({
      child_id: selectedChild,
      recorded_date: "",
      weight: "",
      height: "",
      head_circumference: "",
      notes: "",
    });
    setErrors({});
    setEditId(null);
  };

  // CHART DATA
  const chartData = records.map((r) => ({
    date: r.recorded_date,
    weight: r.weight ? parseFloat(r.weight) : null,
    height: r.height ? parseFloat(r.height) : null,
    head: r.head_circumference ? parseFloat(r.head_circumference) : null,
  }));

  const selectedChildData = children.find((c) => c.id == selectedChild);

  const calcAge = (birthDate) => {
    if (!birthDate) return "-";
    const birth = new Date(birthDate);
    const now = new Date();
    const months =
      (now.getFullYear() - birth.getFullYear()) * 12 +
      (now.getMonth() - birth.getMonth());
    if (months < 12) return `${months} เดือน`;
    return `${Math.floor(months / 12)} ปี ${months % 12} เดือน`;
  };

  const latestRecord = records[records.length - 1];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">📏 ติดตามการเติบโต</h1>
          <p className="text-gray-400 mt-1">บันทึกและติดตามน้ำหนัก ส่วนสูง เส้นรอบศีรษะ</p>
        </div>

        {/* SELECT CHILD */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <label className="text-sm text-gray-500 mb-2 block font-semibold">
            เลือกเด็กที่ต้องการติดตาม
          </label>
          <select
            value={selectedChild}
            onChange={handleChildSelect}
            className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">-- เลือกเด็ก --</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.gender === "male" ? "👦" : "👧"} {c.first_name} {c.last_name}
              </option>
            ))}
          </select>
        </div>

        {selectedChild && (
          <>
            {/* CHILD INFO CARD */}
            {selectedChildData && (
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl shadow p-6 mb-6">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">
                    {selectedChildData.gender === "male" ? "👦" : "👧"}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">
                      {selectedChildData.first_name} {selectedChildData.last_name}
                    </h2>
                    <p className="opacity-80 mt-1">
                      อายุ {calcAge(selectedChildData.birth_date)}
                    </p>
                  </div>
                  {latestRecord && (
                    <div className="ml-auto grid grid-cols-3 gap-4 text-center">
                      <div className="bg-white bg-opacity-20 p-3 rounded-xl">
                        <p className="text-xs opacity-80">น้ำหนักล่าสุด</p>
                        <p className="text-2xl font-bold">{latestRecord.weight || "-"}</p>
                        <p className="text-xs opacity-80">kg</p>
                      </div>
                      <div className="bg-white bg-opacity-20 p-3 rounded-xl">
                        <p className="text-xs opacity-80">ส่วนสูงล่าสุด</p>
                        <p className="text-2xl font-bold">{latestRecord.height || "-"}</p>
                        <p className="text-xs opacity-80">cm</p>
                      </div>
                      <div className="bg-white bg-opacity-20 p-3 rounded-xl">
                        <p className="text-xs opacity-80">รอบศีรษะล่าสุด</p>
                        <p className="text-2xl font-bold">{latestRecord.head_circumference || "-"}</p>
                        <p className="text-xs opacity-80">cm</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6 mb-6">

              {/* FORM */}
              <div className="bg-white rounded-2xl shadow p-6">
                <h2 className="text-xl font-bold text-gray-700 mb-5">
                  {editId ? "✏️ แก้ไขข้อมูล" : "➕ บันทึกการเติบโต"}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                  <div>
                    <label className="text-sm text-gray-500 mb-1 block">วันที่บันทึก *</label>
                    <input
                      type="date"
                      name="recorded_date"
                      value={formData.recorded_date}
                      onChange={handleChange}
                      className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                        errors.recorded_date ? "border-red-400 bg-red-50" : "border-gray-200"
                      }`}
                    />
                    {errors.recorded_date && (
                      <p className="text-red-500 text-xs mt-1">{errors.recorded_date}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-gray-500 mb-1 block">น้ำหนัก (kg)</label>
                      <input
                        type="number"
                        name="weight"
                        placeholder="0.0"
                        step="0.1"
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
                        placeholder="0.0"
                        step="0.1"
                        value={formData.height}
                        onChange={handleChange}
                        className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-gray-500 mb-1 block">เส้นรอบศีรษะ (cm)</label>
                    <input
                      type="number"
                      name="head_circumference"
                      placeholder="0.0"
                      step="0.1"
                      value={formData.head_circumference}
                      onChange={handleChange}
                      className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-500 mb-1 block">หมายเหตุ</label>
                    <textarea
                      name="notes"
                      placeholder="บันทึกเพิ่มเติม..."
                      value={formData.notes}
                      onChange={handleChange}
                      rows={2}
                      className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
                    >
                      {loading ? "กำลังบันทึก..." : editId ? "✏️ อัปเดต" : "➕ บันทึก"}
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

              {/* RECORDS TABLE */}
              <div className="bg-white rounded-2xl shadow p-6">
                <h2 className="text-xl font-bold text-gray-700 mb-4">
                  ประวัติการบันทึก ({records.length} ครั้ง)
                </h2>
                {records.length === 0 ? (
                  <div className="flex items-center justify-center h-40 text-gray-300">
                    ยังไม่มีข้อมูล
                  </div>
                ) : (
                  <div className="overflow-y-auto max-h-80">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-sm">
                          <th className="p-2 text-left">วันที่</th>
                          <th className="p-2 text-left">น้ำหนัก</th>
                          <th className="p-2 text-left">ส่วนสูง</th>
                          <th className="p-2 text-left">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {records.map((r) => (
                          <tr key={r.id} className="hover:bg-gray-50">
                            <td className="p-2 text-sm">{r.recorded_date}</td>
                            <td className="p-2 text-sm">
                              {r.weight ? `${r.weight} kg` : "-"}
                            </td>
                            <td className="p-2 text-sm">
                              {r.height ? `${r.height} cm` : "-"}
                            </td>
                            <td className="p-2">
                              <div className="flex gap-1">
                                <button
                                  onClick={() => editRecord(r)}
                                  className="bg-yellow-400 hover:bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                                >
                                  ✏️
                                </button>
                                <button
                                  onClick={() => deleteRecord(r.id)}
                                  className="bg-red-400 hover:bg-red-500 text-white px-2 py-1 rounded text-xs"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>

            {/* CHARTS */}
            {records.length > 1 && (
              <>
                <div className="bg-white rounded-2xl shadow p-6 mb-6">
                  <h2 className="text-xl font-bold text-gray-700 mb-4">
                    📈 กราฟน้ำหนัก (kg)
                  </h2>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="weight"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        dot={{ r: 5 }}
                        name="น้ำหนัก (kg)"
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-2xl shadow p-6 mb-6">
                  <h2 className="text-xl font-bold text-gray-700 mb-4">
                    📈 กราฟส่วนสูง (cm)
                  </h2>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="height"
                        stroke="#22C55E"
                        strokeWidth={2}
                        dot={{ r: 5 }}
                        name="ส่วนสูง (cm)"
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {chartData.some((d) => d.head) && (
                  <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="text-xl font-bold text-gray-700 mb-4">
                      📈 กราฟเส้นรอบศีรษะ (cm)
                    </h2>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="head"
                          stroke="#EC4899"
                          strokeWidth={2}
                          dot={{ r: 5 }}
                          name="เส้นรอบศีรษะ (cm)"
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </>
            )}

            {records.length === 1 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center text-yellow-600">
                💡 บันทึกข้อมูลอย่างน้อย 2 ครั้งเพื่อดูกราฟพัฒนาการ
              </div>
            )}

          </>
        )}

        {!selectedChild && (
          <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-300">
            <div className="text-6xl mb-4">📏</div>
            <p className="text-xl">เลือกเด็กเพื่อดูข้อมูลการเติบโต</p>
          </div>
        )}

      </div>
    </div>
  );
}

export default Growth;
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";

function Appointments() {

  const [appointments, setAppointments] = useState([]);
  const [children, setChildren] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("list");
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    child_id: "",
    appointment_date: "",
    appointment_type: "",
    doctor_name: "",
    location: "",
    status: "scheduled",
    notes: "",
  });

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  const appointmentTypes = [
    "ตรวจสุขภาพประจำปี",
    "ฉีดวัคซีน",
    "ตรวจพัฒนาการ",
    "ตรวจฟัน",
    "ตรวจสายตา",
    "ติดตามการเติบโต",
    "อื่นๆ",
  ];

  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    } else {
      fetchAppointments();
      fetchChildren();
    }
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/appointments", { headers });
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChildren = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/children", { headers });
      setChildren(res.data);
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
    if (!formData.child_id) newErrors.child_id = "กรุณาเลือกเด็ก";
    if (!formData.appointment_date) newErrors.appointment_date = "กรุณาเลือกวันที่";
    if (!formData.appointment_type) newErrors.appointment_type = "กรุณาเลือกประเภทนัดหมาย";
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
          `http://127.0.0.1:8000/api/appointments/${editId}`,
          formData,
          { headers }
        );
        toast.success("อัปเดตนัดหมายสำเร็จ!");
        setEditId(null);
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/appointments",
          formData,
          { headers }
        );
        toast.success("สร้างนัดหมายสำเร็จ!");
      }
      fetchAppointments();
      resetForm();
      setActiveTab("list");
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  const editAppointment = (apt) => {
    setEditId(apt.id);
    setFormData({
      child_id: apt.child_id,
      appointment_date: apt.appointment_date?.slice(0, 16),
      appointment_type: apt.appointment_type,
      doctor_name: apt.doctor_name || "",
      location: apt.location || "",
      status: apt.status,
      notes: apt.notes || "",
    });
    setActiveTab("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteAppointment = async (id) => {
    if (!window.confirm("ยืนยันการลบนัดหมาย?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/appointments/${id}`, { headers });
      toast.success("ลบนัดหมายสำเร็จ!");
      fetchAppointments();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/appointments/${id}`,
        { status },
        { headers }
      );
      toast.success("อัปเดตสถานะสำเร็จ!");
      fetchAppointments();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด");
    }
  };

  const resetForm = () => {
    setFormData({
      child_id: "", appointment_date: "", appointment_type: "",
      doctor_name: "", location: "", status: "scheduled", notes: "",
    });
    setErrors({});
    setEditId(null);
  };

  const statusColor = (status) => {
    if (status === "completed") return "bg-green-100 text-green-600";
    if (status === "missed") return "bg-red-100 text-red-600";
    return "bg-blue-100 text-blue-600";
  };

  const statusLabel = (status) => {
    if (status === "completed") return "✅ เสร็จสิ้น";
    if (status === "missed") return "❌ พลาด";
    return "📅 นัดหมาย";
  };

  const totalScheduled = appointments.filter((a) => a.status === "scheduled").length;
  const totalCompleted = appointments.filter((a) => a.status === "completed").length;
  const totalMissed = appointments.filter((a) => a.status === "missed").length;

  const filteredAppointments = appointments.filter((a) => {
    const childName = `${a.child?.first_name} ${a.child?.last_name}`.toLowerCase();
    return childName.includes(search.toLowerCase()) ||
      a.appointment_type.toLowerCase().includes(search.toLowerCase());
  });

  const upcomingAppointments = filteredAppointments.filter(
    (a) => a.status === "scheduled" && new Date(a.appointment_date) >= new Date()
  );

  const pastAppointments = filteredAppointments.filter(
    (a) => a.status !== "scheduled" || new Date(a.appointment_date) < new Date()
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📅 ระบบนัดหมาย</h1>
            <p className="text-gray-400 mt-1">จัดการนัดหมายตรวจสุขภาพเด็ก</p>
          </div>
          <button
            onClick={() => { resetForm(); setActiveTab("form"); }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold"
          >
            ➕ สร้างนัดหมาย
          </button>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow">
            <p className="text-blue-100 text-sm">นัดหมายที่กำลังจะมา</p>
            <p className="text-5xl font-bold mt-2">{totalScheduled}</p>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-2xl shadow">
            <p className="text-green-100 text-sm">เสร็จสิ้นแล้ว</p>
            <p className="text-5xl font-bold mt-2">{totalCompleted}</p>
          </div>
          <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-2xl shadow">
            <p className="text-red-100 text-sm">พลาดนัด</p>
            <p className="text-5xl font-bold mt-2">{totalMissed}</p>
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-5 py-2 rounded-lg font-semibold transition ${
              activeTab === "list"
                ? "bg-blue-600 text-white shadow"
                : "bg-white text-gray-600 border hover:bg-gray-50"
            }`}
          >
            📋 รายการนัดหมาย
          </button>
          <button
            onClick={() => { resetForm(); setActiveTab("form"); }}
            className={`px-5 py-2 rounded-lg font-semibold transition ${
              activeTab === "form"
                ? "bg-blue-600 text-white shadow"
                : "bg-white text-gray-600 border hover:bg-gray-50"
            }`}
          >
            ➕ {editId ? "แก้ไขนัดหมาย" : "สร้างนัดหมาย"}
          </button>
        </div>

        {/* TAB: รายการนัดหมาย */}
        {activeTab === "list" && (
          <>
            <div className="mb-4">
              <input
                type="text"
                placeholder="🔍 ค้นหาชื่อเด็กหรือประเภทนัด..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* UPCOMING */}
            {upcomingAppointments.length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-700 mb-3">
                  ⏰ นัดหมายที่กำลังจะมาถึง ({upcomingAppointments.length})
                </h2>
                <div className="space-y-3">
                  {upcomingAppointments.map((apt) => (
                    <div key={apt.id} className="bg-white rounded-2xl shadow p-5 border-l-4 border-blue-500">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">
                            {apt.child?.gender === "male" ? "👦" : "👧"}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-800">
                              {apt.child?.first_name} {apt.child?.last_name}
                            </h3>
                            <p className="text-blue-600 font-semibold text-sm">
                              {apt.appointment_type}
                            </p>
                            <div className="flex gap-3 mt-1 text-xs text-gray-400">
                              <span>📅 {new Date(apt.appointment_date).toLocaleString("th-TH")}</span>
                              {apt.location && <span>📍 {apt.location}</span>}
                              {apt.doctor_name && <span>👨‍⚕️ {apt.doctor_name}</span>}
                            </div>
                            {apt.notes && (
                              <p className="text-gray-400 text-xs mt-1">📝 {apt.notes}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 items-end">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(apt.status)}`}>
                            {statusLabel(apt.status)}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateStatus(apt.id, "completed")}
                              className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-xs"
                            >
                              ✅ เสร็จ
                            </button>
                            <button
                              onClick={() => updateStatus(apt.id, "missed")}
                              className="bg-red-400 hover:bg-red-500 text-white px-3 py-1 rounded-lg text-xs"
                            >
                              ❌ พลาด
                            </button>
                            <button
                              onClick={() => editAppointment(apt)}
                              className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-lg text-xs"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => deleteAppointment(apt.id)}
                              className="bg-gray-300 hover:bg-gray-400 text-gray-600 px-3 py-1 rounded-lg text-xs"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PAST */}
            {pastAppointments.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-700 mb-3">
                  📋 ประวัตินัดหมาย ({pastAppointments.length})
                </h2>
                <div className="space-y-3">
                  {pastAppointments.map((apt) => (
                    <div key={apt.id} className={`bg-white rounded-2xl shadow p-5 border-l-4 ${
                      apt.status === "completed" ? "border-green-400" :
                      apt.status === "missed" ? "border-red-400" : "border-gray-300"
                    }`}>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">
                            {apt.child?.gender === "male" ? "👦" : "👧"}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-800">
                              {apt.child?.first_name} {apt.child?.last_name}
                            </h3>
                            <p className="text-gray-600 text-sm">{apt.appointment_type}</p>
                            <div className="flex gap-3 mt-1 text-xs text-gray-400">
                              <span>📅 {new Date(apt.appointment_date).toLocaleString("th-TH")}</span>
                              {apt.location && <span>📍 {apt.location}</span>}
                              {apt.doctor_name && <span>👨‍⚕️ {apt.doctor_name}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 items-end">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(apt.status)}`}>
                            {statusLabel(apt.status)}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => editAppointment(apt)}
                              className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded-lg text-xs"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => deleteAppointment(apt.id)}
                              className="bg-gray-300 hover:bg-gray-400 text-gray-600 px-3 py-1 rounded-lg text-xs"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredAppointments.length === 0 && (
              <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-300">
                <div className="text-6xl mb-4">📅</div>
                <p className="text-xl">ยังไม่มีนัดหมาย</p>
                <button
                  onClick={() => setActiveTab("form")}
                  className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                >
                  สร้างนัดหมายแรก
                </button>
              </div>
            )}
          </>
        )}

        {/* TAB: FORM */}
        {activeTab === "form" && (
          <div className="bg-white rounded-2xl shadow p-6 max-w-2xl">
            <h2 className="text-xl font-bold text-gray-700 mb-6">
              {editId ? "✏️ แก้ไขนัดหมาย" : "➕ สร้างนัดหมายใหม่"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="text-sm text-gray-500 mb-1 block">เด็ก *</label>
                <select
                  name="child_id"
                  value={formData.child_id}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.child_id ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                >
                  <option value="">-- เลือกเด็ก --</option>
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.gender === "male" ? "👦" : "👧"} {c.first_name} {c.last_name}
                    </option>
                  ))}
                </select>
                {errors.child_id && <p className="text-red-500 text-xs mt-1">{errors.child_id}</p>}
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">ประเภทนัดหมาย *</label>
                <select
                  name="appointment_type"
                  value={formData.appointment_type}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.appointment_type ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                >
                  <option value="">-- เลือกประเภท --</option>
                  {appointmentTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.appointment_type && (
                  <p className="text-red-500 text-xs mt-1">{errors.appointment_type}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">วันที่และเวลานัด *</label>
                <input
                  type="datetime-local"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleChange}
                  className={`border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    errors.appointment_date ? "border-red-400 bg-red-50" : "border-gray-200"
                  }`}
                />
                {errors.appointment_date && (
                  <p className="text-red-500 text-xs mt-1">{errors.appointment_date}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">ชื่อแพทย์/อสม.</label>
                  <input
                    type="text"
                    name="doctor_name"
                    placeholder="ชื่อแพทย์หรืออสม."
                    value={formData.doctor_name}
                    onChange={handleChange}
                    className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">สถานที่</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="โรงพยาบาล/คลินิก"
                    value={formData.location}
                    onChange={handleChange}
                    className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
              </div>

              {editId && (
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">สถานะ</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="scheduled">📅 นัดหมาย</option>
                    <option value="completed">✅ เสร็จสิ้น</option>
                    <option value="missed">❌ พลาด</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-sm text-gray-500 mb-1 block">หมายเหตุ</label>
                <textarea
                  name="notes"
                  placeholder="รายละเอียดเพิ่มเติม..."
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="border border-gray-200 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
                >
                  {loading ? "กำลังบันทึก..." : editId ? "✏️ อัปเดต" : "➕ สร้างนัดหมาย"}
                </button>
                <button
                  type="button"
                  onClick={() => { resetForm(); setActiveTab("list"); }}
                  className="flex-1 bg-gray-200 text-gray-600 p-3 rounded-lg hover:bg-gray-300 font-semibold"
                >
                  ยกเลิก
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default Appointments;
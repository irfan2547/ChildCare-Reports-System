import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast"; // เปลี่ยนจาก alert เป็น toast เพื่อความสวยงาม

function Vaccines() {

  const [vaccines, setVaccines] = useState([]);
  const [children, setChildren] = useState([]);
  const [childVaccines, setChildVaccines] = useState([]);
  const [pendingVaccines, setPendingVaccines] = useState([]);
  const [editId, setEditId] = useState(null);
  const [activeTab, setActiveTab] = useState("vaccines");
  const [selectedChild, setSelectedChild] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    recommended_age_months: "",
    dose_number: "1",
  });

  const [recordForm, setRecordForm] = useState({
    child_id: "",
    vaccine_id: "",
    given_date: "",
    next_due_date: "",
    status: "pending",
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
      fetchVaccines();
      fetchChildren();
      fetchPendingVaccines();
    }
  }, []);

  const fetchVaccines = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/vaccines", { headers });
      setVaccines(res.data);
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

  const fetchPendingVaccines = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/pending-vaccines", { headers });
      setPendingVaccines(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChildVaccines = async (childId) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/children/${childId}/vaccines`, { headers });
      setChildVaccines(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleRecordChange = (e) => setRecordForm({ ...recordForm, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`http://127.0.0.1:8000/api/vaccines/${editId}`, formData, { headers });
        toast.success("อัปเดตข้อมูลวัคซีนสำเร็จ!");
        setEditId(null);
      } else {
        await axios.post("http://127.0.0.1:8000/api/vaccines", formData, { headers });
        toast.success("เพิ่มวัคซีนใหม่สำเร็จ!");
      }
      fetchVaccines();
      setFormData({ name: "", description: "", recommended_age_months: "", dose_number: "1" });
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    }
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://127.0.0.1:8000/api/child-vaccines", recordForm, { headers });
      toast.success("บันทึกประวัติวัคซีนสำเร็จ!");
      setRecordForm({ child_id: "", vaccine_id: "", given_date: "", next_due_date: "", status: "pending", notes: "" });
      fetchPendingVaccines();
      if (selectedChild) fetchChildVaccines(selectedChild);
    } catch (err) {
      toast.error(err.response?.data?.message || "เกิดข้อผิดพลาด");
    }
  };

  const editVaccine = (vaccine) => {
    setEditId(vaccine.id);
    setFormData({
      name: vaccine.name,
      description: vaccine.description || "",
      recommended_age_months: vaccine.recommended_age_months,
      dose_number: vaccine.dose_number,
    });
    setActiveTab("vaccines");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteVaccine = async (id) => {
    if (!window.confirm("ยืนยันการลบวัคซีนนี้?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/vaccines/${id}`, { headers });
      toast.success("ลบวัคซีนสำเร็จ!");
      fetchVaccines();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการลบ");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/child-vaccines/${id}`,
        { status, given_date: status === "given" ? new Date().toISOString().split("T")[0] : null },
        { headers }
      );
      toast.success("อัปเดตสถานะเป็น 'ฉีดแล้ว' แล้ว!");
      fetchPendingVaccines();
      if (selectedChild) fetchChildVaccines(selectedChild);
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด");
    }
  };

  const handleChildSelect = (e) => {
    setSelectedChild(e.target.value);
    if (e.target.value) fetchChildVaccines(e.target.value);
    else setChildVaccines([]);
  };

  const statusColor = (status) => {
    if (status === "given") return "bg-green-100 text-green-700";
    if (status === "missed") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };
  
  const statusLabel = (status) => {
    if (status === "given") return "ฉีดแล้ว";
    if (status === "missed") return "พลาด";
    return "รอฉีด";
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar />

      <div className="flex-1 p-8">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">💉 จัดการวัคซีน</h1>
          <p className="text-gray-400 mt-1">เพิ่ม บันทึก และติดตามประวัติการฉีดวัคซีน</p>
        </div>

        {/* PENDING ALERT */}
        {pendingVaccines.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/30 rounded-2xl p-5 mb-8 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">⚠️</span>
              <h2 className="text-lg font-bold text-amber-700 dark:text-amber-400">
                แจ้งเตือน: วัคซีนที่ต้องฉีด ({pendingVaccines.length} รายการ)
              </h2>
            </div>
            <ul className="space-y-2">
              {pendingVaccines.map((pv) => (
                <li key={pv.id} className="flex justify-between items-center bg-white dark:bg-slate-800 p-3 rounded-xl border border-amber-100 dark:border-slate-700">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>{pv.child?.first_name} {pv.child?.last_name}</strong>
                    {" — "}{pv.vaccine?.name}
                    {pv.next_due_date && ` (ครบกำหนด: ${pv.next_due_date})`}
                  </span>
                  <button
                    onClick={() => updateStatus(pv.id, "given")}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold shadow-sm transition"
                  >
                    ✅ ฉีดแล้ว
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* TABS */}
        <div className="flex gap-2 mb-6 bg-white dark:bg-slate-800 p-1.5 rounded-2xl shadow-sm w-fit border border-gray-100 dark:border-slate-700">
          {["vaccines", "record", "history"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700"
              }`}
            >
              {tab === "vaccines" && "📦 ทะเบียนวัคซีน"}
              {tab === "record" && "💉 บันทึกการฉีด"}
              {tab === "history" && "📋 ประวัติ"}
            </button>
          ))}
        </div>

        {/* TAB: จัดการวัคซีน */}
        {activeTab === "vaccines" && (
          <>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-700 dark:text-white mb-5">
                {editId ? "✏️ แก้ไขข้อมูลวัคซีน" : "➕ เพิ่มวัคซีนใหม่"}
              </h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">ชื่อวัคซีน *</label>
                  <input type="text" name="name" placeholder="เช่น วัคซีนป้องเหลือง" value={formData.name} onChange={handleChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" required />
                </div>
                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">อายุที่แนะนำ (เดือน) *</label>
                  <input type="number" name="recommended_age_months" placeholder="เช่น 4" value={formData.recommended_age_months} onChange={handleChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" required />
                </div>
                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">เข็มที่ *</label>
                  <input type="number" name="dose_number" placeholder="1" value={formData.dose_number} onChange={handleChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" required />
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">รายละเอียด</label>
                  <textarea name="description" placeholder="รายละเอียดเพิ่มเติม..." value={formData.description} onChange={handleChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" rows={2} />
                </div>
                <div className="col-span-2 flex gap-3">
                  <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl shadow-sm font-semibold transition">
                    {editId ? "✏️ อัปเดตข้อมูล" : "➕ เพิ่มวัคซีน"}
                  </button>
                  {editId && (
                    <button type="button" onClick={() => { setEditId(null); setFormData({ name: "", description: "", recommended_age_months: "", dose_number: "1" }); }} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 dark:bg-slate-700 dark:text-gray-300 p-3 rounded-xl font-semibold transition">
                      ยกเลิก
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-xl font-bold text-gray-700 dark:text-white mb-4">รายการวัคซีนทั้งหมด ({vaccines.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-sm">
                      <th className="p-3 text-left rounded-tl-xl">ชื่อวัคซีน</th>
                      <th className="p-3 text-left">อายุที่แนะนำ</th>
                      <th className="p-3 text-left">เข็มที่</th>
                      <th className="p-3 text-left">รายละเอียด</th>
                      <th className="p-3 text-center rounded-tr-xl">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {vaccines.length === 0 ? (
                      <tr><td colSpan={5} className="text-center text-gray-300 py-10">ยังไม่มีข้อมูลวัคซีน</td></tr>
                    ) : (
                      vaccines.map((v) => (
                        <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                          <td className="p-3 font-medium text-gray-800 dark:text-gray-200">{v.name}</td>
                          <td className="p-3 text-gray-500">{v.recommended_age_months} เดือน</td>
                          <td className="p-3 text-gray-500">เข็มที่ {v.dose_number}</td>
                          <td className="p-3 text-gray-500 text-sm">{v.description || "-"}</td>
                          <td className="p-3">
                            <div className="flex gap-2 justify-center">
                              <button onClick={() => editVaccine(v)} className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 px-3 py-1.5 rounded-lg text-sm font-semibold transition">✏️ แก้ไข</button>
                              <button onClick={() => deleteVaccine(v.id)} className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1.5 rounded-lg text-sm font-semibold transition">🗑️ ลบ</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* TAB: บันทึกวัคซีน */}
        {activeTab === "record" && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
            <h2 className="text-xl font-bold text-gray-700 dark:text-white mb-5">บันทึกวัคซีนที่เด็กได้รับ</h2>
            <form onSubmit={handleRecordSubmit} className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">เลือกเด็ก *</label>
                <select name="child_id" value={recordForm.child_id} onChange={handleRecordChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" required>
                  <option value="">-- เลือกเด็ก --</option>
                  {children.map((c) => (<option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>))}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">เลือกวัคซีน *</label>
                <select name="vaccine_id" value={recordForm.vaccine_id} onChange={handleRecordChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" required>
                  <option value="">-- เลือกวัคซีน --</option>
                  {vaccines.map((v) => (<option key={v.id} value={v.id}>{v.name} (เข็มที่ {v.dose_number})</option>))}
                </select>
              </div>
              
              <div className="col-span-2">
                <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">สถานะ *</label>
                <select name="status" value={recordForm.status} onChange={handleRecordChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition">
                  <option value="pending">รอฉีด</option>
                  <option value="given">ฉีดแล้ว</option>
                  <option value="missed">พลาด</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">วันที่ฉีด</label>
                <input type="date" name="given_date" value={recordForm.given_date} onChange={handleRecordChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
              </div>
              <div>
                <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">วันนัดครั้งถัดไป</label>
                <input type="date" name="next_due_date" value={recordForm.next_due_date} onChange={handleRecordChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
              </div>

              <div className="col-span-2">
                <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">หมายเหตุ</label>
                <textarea name="notes" placeholder="หมายเหตุเพิ่มเติม..." value={recordForm.notes} onChange={handleRecordChange} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" rows={2} />
              </div>

              <button type="submit" className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl shadow-sm font-semibold transition">
                💉 บันทึกข้อมูล
              </button>
            </form>
          </div>
        )}

        {/* TAB: ประวัติวัคซีน */}
        {activeTab === "history" && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
            <h2 className="text-xl font-bold text-gray-700 dark:text-white mb-5">ประวัติวัคซีนตามเด็ก</h2>
            
            <select value={selectedChild} onChange={handleChildSelect} className="border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white p-3 rounded-xl w-full mb-6 focus:ring-2 focus:ring-blue-500 outline-none transition">
              <option value="">-- เลือกเด็กเพื่อดูประวัติ --</option>
              {children.map((c) => (<option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>))}
            </select>

            {childVaccines.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-sm">
                      <th className="p-3 text-left rounded-tl-xl">วัคซีน</th>
                      <th className="p-3 text-left">วันที่ฉีด</th>
                      <th className="p-3 text-left">นัดครั้งถัดไป</th>
                      <th className="p-3 text-left">สถานะ</th>
                      <th className="p-3 text-left rounded-tr-xl">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {childVaccines.map((cv) => (
                      <tr key={cv.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                        <td className="p-3 font-medium text-gray-800 dark:text-gray-200">{cv.vaccine?.name}</td>
                        <td className="p-3 text-gray-500">{cv.given_date || "-"}</td>
                        <td className="p-3 text-gray-500">{cv.next_due_date || "-"}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusColor(cv.status)}`}>
                            {statusLabel(cv.status)}
                          </span>
                        </td>
                        <td className="p-3">
                          {cv.status === "pending" && (
                            <button onClick={() => updateStatus(cv.id, "given")} className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1.5 rounded-lg text-sm font-semibold transition">
                              ✅ บันทึกว่าฉีดแล้ว
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              selectedChild && <p className="text-gray-300 dark:text-slate-600 text-center py-10 text-sm">ยังไม่มีข้อมูลประวัติวัคซีนสำหรับเด็กคนนี้</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default Vaccines;
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";
import {
  exportChildrenPDF,
  exportParentsPDF,
  exportVaccinesPDF,
  exportSummaryPDF,
} from "../utils/pdfExport";

function Reports() {

  const [children, setChildren] = useState([]);
  const [parents, setParents] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [pendingVaccines, setPendingVaccines] = useState([]);
  const [activeTab, setActiveTab] = useState("summary");

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    } else {
      fetchAll();
    }
  }, []);

  const fetchAll = async () => {
    try {
      const [c, p, v, pv] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/children", { headers }),
        axios.get("http://127.0.0.1:8000/api/parents", { headers }),
        axios.get("http://127.0.0.1:8000/api/vaccines", { headers }),
        axios.get("http://127.0.0.1:8000/api/pending-vaccines", { headers }),
      ]);
      setChildren(c.data);
      setParents(p.data);
      setVaccines(v.data);
      setPendingVaccines(pv.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ─── STATS ──────────────────────────────────────────────
  const totalChildren = children.length;
  const totalMale = children.filter((c) => c.gender === "male").length;
  const totalFemale = children.filter((c) => c.gender === "female").length;
  const totalParents = parents.length;
  const totalVaccines = vaccines.length;
  const totalPending = pendingVaccines.length;

  const genderData = [
    { name: "ชาย", value: totalMale },
    { name: "หญิง", value: totalFemale },
  ];
  const COLORS = ["#3B82F6", "#EC4899"];

  const weightData = children
    .filter((c) => c.weight)
    .map((c) => ({
      name: c.first_name,
      weight: parseFloat(c.weight),
      height: parseFloat(c.height),
    }));

  const vaccineStatusData = [
    { name: "ฉีดแล้ว", value: pendingVaccines.filter((v) => v.status === "given").length },
    { name: "รอฉีด", value: pendingVaccines.filter((v) => v.status === "pending").length },
    { name: "พลาด", value: pendingVaccines.filter((v) => v.status === "missed").length },
  ];
  const VACCINE_COLORS = ["#22C55E", "#EAB308", "#EF4444"];

  // ─── PDF EXPORT ─────────────────────────────────────────
  const exportPDF = (type) => {
    if (type === "children") exportChildrenPDF(children);
    else if (type === "parents") exportParentsPDF(parents);
    else if (type === "vaccines") exportVaccinesPDF(pendingVaccines);
    else if (type === "summary") exportSummaryPDF({
      totalChildren, totalMale, totalFemale,
      totalParents, totalVaccines, totalPending,
    });
    toast.success("ดาวน์โหลด PDF สำเร็จ!");
  };

  // ─── EXCEL EXPORT ───────────────────────────────────────
  const exportExcel = (type) => {
    let data = [];
    let filename = "";

    if (type === "children") {
      data = children.map((c) => ({
        ID: c.id,
        ชื่อ: c.first_name,
        นามสกุล: c.last_name,
        เพศ: c.gender === "male" ? "ชาย" : "หญิง",
        วันเกิด: c.birth_date || "-",
        "น้ำหนัก(kg)": c.weight || "-",
        "ส่วนสูง(cm)": c.height || "-",
        ที่อยู่: c.address || "-",
      }));
      filename = "report-children.xlsx";
    }

    if (type === "parents") {
      data = parents.map((p) => ({
        ID: p.id,
        ชื่อ: p.first_name,
        นามสกุล: p.last_name,
        โทรศัพท์: p.phone || "-",
        อีเมล: p.email || "-",
        ที่อยู่: p.address || "-",
        จำนวนบุตร: p.children?.length || 0,
      }));
      filename = "report-parents.xlsx";
    }

    if (type === "vaccines") {
      data = pendingVaccines.map((pv) => ({
        เด็ก: `${pv.child?.first_name} ${pv.child?.last_name}`,
        วัคซีน: pv.vaccine?.name,
        ครบกำหนด: pv.next_due_date || "-",
        สถานะ:
          pv.status === "given" ? "ฉีดแล้ว" :
          pv.status === "pending" ? "รอฉีด" : "พลาด",
        หมายเหตุ: pv.notes || "-",
      }));
      filename = "report-vaccines.xlsx";
    }

    if (type === "summary") {
      data = [
        { หัวข้อ: "เด็กทั้งหมด", จำนวน: totalChildren },
        { หัวข้อ: "เพศชาย", จำนวน: totalMale },
        { หัวข้อ: "เพศหญิง", จำนวน: totalFemale },
        { หัวข้อ: "ผู้ปกครองทั้งหมด", จำนวน: totalParents },
        { หัวข้อ: "วัคซีนทั้งหมด", จำนวน: totalVaccines },
        { หัวข้อ: "วัคซีนรอฉีด", จำนวน: totalPending },
      ];
      filename = "report-summary.xlsx";
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, filename);
    toast.success("ดาวน์โหลด Excel สำเร็จ!");
  };

  // ─── EXPORT BUTTONS COMPONENT ───────────────────────────
  const ExportButtons = ({ type }) => (
    <div className="flex gap-2">
      <button
        onClick={() => exportPDF(type)}
        className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
      >
        📄 Export PDF
      </button>
      <button
        onClick={() => exportExcel(type)}
        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
      >
        📊 Export Excel
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">📈 Reports</h1>
          <p className="text-gray-400 mt-1">รายงานและสถิติระบบ ChildCare</p>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6">
          {["summary", "growth", "vaccine", "parents"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg font-semibold transition ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow"
                  : "bg-white text-gray-600 border hover:bg-gray-50"
              }`}
            >
              {tab === "summary" && "📊 สรุปภาพรวม"}
              {tab === "growth" && "📏 การเติบโต"}
              {tab === "vaccine" && "💉 วัคซีน"}
              {tab === "parents" && "👨‍👩‍👧 ผู้ปกครอง"}
            </button>
          ))}
        </div>

        {/* TAB: สรุปภาพรวม */}
        {activeTab === "summary" && (
          <>
            <div className="flex justify-end mb-4">
              <ExportButtons type="summary" />
            </div>

            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow">
                <h2 className="text-lg font-bold">👶 เด็กทั้งหมด</h2>
                <p className="text-5xl mt-3 font-bold">{totalChildren}</p>
                <p className="text-sm mt-2 opacity-80">ชาย {totalMale} | หญิง {totalFemale}</p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-2xl shadow">
                <h2 className="text-lg font-bold">👨‍👩‍👧 ผู้ปกครอง</h2>
                <p className="text-5xl mt-3 font-bold">{totalParents}</p>
              </div>
              <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-2xl shadow">
                <h2 className="text-lg font-bold">💉 วัคซีนรอฉีด</h2>
                <p className="text-5xl mt-3 font-bold">{totalPending}</p>
                <p className="text-sm mt-2 opacity-80">จาก {totalVaccines} ประเภท</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">สัดส่วนเพศ</h2>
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
          </>
        )}

        {/* TAB: การเติบโต */}
        {activeTab === "growth" && (
          <>
            <div className="flex justify-end mb-4">
              <ExportButtons type="children" />
            </div>

            <div className="bg-white rounded-2xl shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">น้ำหนักเด็กแต่ละคน (kg)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weightData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="weight" fill="#3B82F6" name="น้ำหนัก (kg)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">ส่วนสูงเด็กแต่ละคน (cm)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weightData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="height" fill="#22C55E" name="ส่วนสูง (cm)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">ตารางข้อมูลการเติบโต</h2>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm">
                    <th className="p-3 text-left">ชื่อ</th>
                    <th className="p-3 text-left">นามสกุล</th>
                    <th className="p-3 text-left">เพศ</th>
                    <th className="p-3 text-left">วันเกิด</th>
                    <th className="p-3 text-left">น้ำหนัก (kg)</th>
                    <th className="p-3 text-left">ส่วนสูง (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {children.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="p-3">{c.first_name}</td>
                      <td className="p-3">{c.last_name}</td>
                      <td className="p-3">{c.gender === "male" ? "ชาย" : "หญิง"}</td>
                      <td className="p-3">{c.birth_date || "-"}</td>
                      <td className="p-3">{c.weight || "-"}</td>
                      <td className="p-3">{c.height || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* TAB: วัคซีน */}
        {activeTab === "vaccine" && (
          <>
            <div className="flex justify-end mb-4">
              <ExportButtons type="vaccines" />
            </div>

            <div className="bg-white rounded-2xl shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">สถานะวัคซีนทั้งหมด</h2>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={vaccineStatusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label>
                    {vaccineStatusData.map((_, i) => (
                      <Cell key={i} fill={VACCINE_COLORS[i % VACCINE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">รายการวัคซีนที่รอฉีด</h2>
              {pendingVaccines.length === 0 ? (
                <p className="text-gray-300 text-center py-10">ไม่มีวัคซีนที่รอฉีด</p>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-sm">
                      <th className="p-3 text-left">เด็ก</th>
                      <th className="p-3 text-left">วัคซีน</th>
                      <th className="p-3 text-left">ครบกำหนด</th>
                      <th className="p-3 text-left">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pendingVaccines.map((pv) => (
                      <tr key={pv.id} className="hover:bg-gray-50">
                        <td className="p-3">{pv.child?.first_name} {pv.child?.last_name}</td>
                        <td className="p-3">{pv.vaccine?.name}</td>
                        <td className="p-3">{pv.next_due_date || "-"}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            pv.status === "given" ? "bg-green-100 text-green-600" :
                            pv.status === "pending" ? "bg-yellow-100 text-yellow-600" :
                            "bg-red-100 text-red-600"
                          }`}>
                            {pv.status === "given" ? "ฉีดแล้ว" :
                             pv.status === "pending" ? "รอฉีด" : "พลาด"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* TAB: ผู้ปกครอง */}
        {activeTab === "parents" && (
          <>
            <div className="flex justify-end mb-4">
              <ExportButtons type="parents" />
            </div>

            <div className="bg-white rounded-2xl shadow p-6">
              <h2 className="text-xl font-semibold mb-4">
                รายงานผู้ปกครอง ({totalParents} คน)
              </h2>
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm">
                    <th className="p-3 text-left">ชื่อ</th>
                    <th className="p-3 text-left">นามสกุล</th>
                    <th className="p-3 text-left">โทรศัพท์</th>
                    <th className="p-3 text-left">อีเมล</th>
                    <th className="p-3 text-left">จำนวนบุตร</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {parents.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-3">{p.first_name}</td>
                      <td className="p-3">{p.last_name}</td>
                      <td className="p-3">{p.phone || "-"}</td>
                      <td className="p-3">{p.email || "-"}</td>
                      <td className="p-3">
                        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-semibold">
                          {p.children?.length || 0} คน
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Reports;
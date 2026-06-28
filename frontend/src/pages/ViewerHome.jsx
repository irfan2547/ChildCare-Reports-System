import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import { getUser } from "../utils/auth";

function ViewerHome() {

  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childVaccines, setChildVaccines] = useState([]);

  const token = localStorage.getItem("token");
  const user = getUser();
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/children", { headers });
      setChildren(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChildVaccines = async (childId) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/children/${childId}/vaccines`,
        { headers }
      );
      setChildVaccines(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const selectChild = (child) => {
    setSelectedChild(child);
    fetchChildVaccines(child.id);
  };

  const statusColor = (status) => {
    if (status === "given") return "bg-green-100 text-green-700";
    if (status === "missed") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  const calcAge = (birthDate) => {
    if (!birthDate) return "-";
    const birth = new Date(birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birth.getFullYear()) * 12 +
      (now.getMonth() - birth.getMonth());
    if (months < 12) return `${months} เดือน`;
    return `${Math.floor(months / 12)} ปี ${months % 12} เดือน`;
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1 bg-gray-100 p-10">
        <h1 className="text-4xl font-bold text-blue-600 mb-2">
          สวัสดี, {user?.name}
        </h1>
        <p className="text-gray-400 mb-8">ข้อมูลสุขภาพบุตร</p>

        <div className="grid grid-cols-3 gap-5 mb-8">
          {children.map((child) => (
            <div
              key={child.id}
              onClick={() => selectChild(child)}
              className={`bg-white p-6 rounded-xl shadow cursor-pointer hover:shadow-lg transition border-2 ${
                selectedChild?.id === child.id ? "border-blue-500" : "border-transparent"
              }`}
            >
              <div className="text-5xl text-center mb-3">
                {child.gender === "male" ? "👦" : "👧"}
              </div>
              <h2 className="text-xl font-bold text-center">
                {child.first_name} {child.last_name}
              </h2>
              <p className="text-center text-gray-400 text-sm mt-1">
                อายุ {calcAge(child.birth_date)}
              </p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="bg-blue-50 p-3 rounded text-center">
                  <p className="text-xs text-gray-400">น้ำหนัก</p>
                  <p className="font-bold text-blue-600">{child.weight || "-"} kg</p>
                </div>
                <div className="bg-green-50 p-3 rounded text-center">
                  <p className="text-xs text-gray-400">ส่วนสูง</p>
                  <p className="font-bold text-green-600">{child.height || "-"} cm</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* VACCINE DETAIL */}
        {selectedChild && (
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold mb-4">
              💉 ประวัติวัคซีน — {selectedChild.first_name} {selectedChild.last_name}
            </h2>

            {childVaccines.length === 0 ? (
              <p className="text-gray-400 text-center py-6">ไม่มีข้อมูลวัคซีน</p>
            ) : (
              <table className="w-full border">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="p-3 border">วัคซีน</th>
                    <th className="p-3 border">วันที่ฉีด</th>
                    <th className="p-3 border">นัดครั้งถัดไป</th>
                    <th className="p-3 border">สถานะ</th>
                    <th className="p-3 border">หมายเหตุ</th>
                  </tr>
                </thead>
                <tbody>
                  {childVaccines.map((cv) => (
                    <tr key={cv.id} className="hover:bg-gray-50">
                      <td className="p-3 border">{cv.vaccine?.name}</td>
                      <td className="p-3 border">{cv.given_date || "-"}</td>
                      <td className="p-3 border">{cv.next_due_date || "-"}</td>
                      <td className="p-3 border">
                        <span className={`px-2 py-1 rounded text-sm font-medium ${statusColor(cv.status)}`}>
                          {cv.status === "given" && "✅ ฉีดแล้ว"}
                          {cv.status === "pending" && "⏳ รอฉีด"}
                          {cv.status === "missed" && "❌ พลาด"}
                        </span>
                      </td>
                      <td className="p-3 border">{cv.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default ViewerHome;
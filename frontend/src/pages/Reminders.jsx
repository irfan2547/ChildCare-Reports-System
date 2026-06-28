import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";

function Reminders() {

  const [upcoming, setUpcoming] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overdue");

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  useEffect(() => {
    if (!token) {
      window.location.href = "/";
    } else {
      fetchReminders();
    }
  }, []);

  const fetchReminders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/reminders/summary",
        { headers }
      );
      setUpcoming(res.data.upcoming);
      setOverdue(res.data.overdue);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAsGiven = async (id) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/child-vaccines/${id}`,
        {
          status: "given",
          given_date: new Date().toISOString().split("T")[0],
        },
        { headers }
      );
      toast.success("บันทึกการฉีดวัคซีนสำเร็จ!");
      fetchReminders();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด");
    }
  };

  const markAsMissed = async (id) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/child-vaccines/${id}`,
        { status: "missed" },
        { headers }
      );
      toast.success("บันทึกสถานะพลาดแล้ว");
      fetchReminders();
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด");
    }
  };

  const getDaysLeft = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getDaysOverdue = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((today - due) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const ReminderCard = ({ item, type }) => {
    const daysLeft = type === "upcoming" ? getDaysLeft(item.next_due_date) : null;
    const daysOverdue = type === "overdue" ? getDaysOverdue(item.next_due_date) : null;

    return (
      <div className={`bg-white rounded-2xl shadow p-5 border-l-4 ${
        type === "overdue" ? "border-red-500" : "border-yellow-400"
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`text-3xl p-3 rounded-xl ${
              type === "overdue" ? "bg-red-50" : "bg-yellow-50"
            }`}>
              {item.child?.gender === "male" ? "👦" : "👧"}
            </div>
            <div>
              <h3 className="font-bold text-gray-800">
                {item.child?.first_name} {item.child?.last_name}
              </h3>
              <p className="text-gray-500 text-sm">💉 {item.vaccine?.name}</p>
              <p className="text-gray-400 text-xs mt-1">
                ครบกำหนด: {item.next_due_date}
              </p>
            </div>
          </div>

          <div className="text-right">
            {type === "overdue" ? (
              <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold block mb-2">
                เลยกำหนด {daysOverdue} วัน
              </span>
            ) : (
              <span className={`px-3 py-1 rounded-full text-sm font-semibold block mb-2 ${
                daysLeft === 0
                  ? "bg-red-100 text-red-600"
                  : daysLeft <= 3
                  ? "bg-orange-100 text-orange-600"
                  : "bg-yellow-100 text-yellow-600"
              }`}>
                {daysLeft === 0 ? "ครบกำหนดวันนี้!" : `อีก ${daysLeft} วัน`}
              </span>
            )}

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => markAsGiven(item.id)}
                className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-medium"
              >
                ✅ ฉีดแล้ว
              </button>
              <button
                onClick={() => markAsMissed(item.id)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-600 px-3 py-1 rounded-lg text-sm font-medium"
              >
                ❌ พลาด
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">🔔 การแจ้งเตือนวัคซีน</h1>
          <p className="text-gray-400 mt-1">ติดตามวัคซีนที่ครบกำหนดและเลยกำหนด</p>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-3 gap-5 mb-8">
          <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-2xl shadow">
            <p className="text-red-100 text-sm">เลยกำหนดแล้ว</p>
            <p className="text-5xl font-bold mt-2">{overdue.length}</p>
            <p className="text-red-100 text-sm mt-1">รายการ</p>
          </div>
          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-2xl shadow">
            <p className="text-yellow-100 text-sm">ครบกำหนดใน 7 วัน</p>
            <p className="text-5xl font-bold mt-2">{upcoming.length}</p>
            <p className="text-yellow-100 text-sm mt-1">รายการ</p>
          </div>
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow">
            <p className="text-blue-100 text-sm">รวมทั้งหมด</p>
            <p className="text-5xl font-bold mt-2">{overdue.length + upcoming.length}</p>
            <p className="text-blue-100 text-sm mt-1">รายการที่ต้องดำเนินการ</p>
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("overdue")}
            className={`px-5 py-2 rounded-lg font-semibold transition ${
              activeTab === "overdue"
                ? "bg-red-500 text-white shadow"
                : "bg-white text-gray-600 border hover:bg-gray-50"
            }`}
          >
            ❗ เลยกำหนด ({overdue.length})
          </button>
          <button
            onClick={() => setActiveTab("upcoming")}
            className={`px-5 py-2 rounded-lg font-semibold transition ${
              activeTab === "upcoming"
                ? "bg-yellow-500 text-white shadow"
                : "bg-white text-gray-600 border hover:bg-gray-50"
            }`}
          >
            ⏰ ใกล้ครบกำหนด ({upcoming.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-300">
            <div className="text-5xl mb-4">⏳</div>
            <p>กำลังโหลดข้อมูล...</p>
          </div>
        ) : (
          <>
            {activeTab === "overdue" && (
              <div className="space-y-4">
                {overdue.length === 0 ? (
                  <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-300">
                    <div className="text-6xl mb-4">✅</div>
                    <p className="text-xl">ไม่มีวัคซีนที่เลยกำหนด</p>
                  </div>
                ) : (
                  overdue.map((item) => (
                    <ReminderCard key={item.id} item={item} type="overdue" />
                  ))
                )}
              </div>
            )}

            {activeTab === "upcoming" && (
              <div className="space-y-4">
                {upcoming.length === 0 ? (
                  <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-300">
                    <div className="text-6xl mb-4">✅</div>
                    <p className="text-xl">ไม่มีวัคซีนที่ใกล้ครบกำหนดใน 7 วัน</p>
                  </div>
                ) : (
                  upcoming.map((item) => (
                    <ReminderCard key={item.id} item={item} type="upcoming" />
                  ))
                )}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default Reminders;
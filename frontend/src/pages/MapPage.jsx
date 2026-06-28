import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";

// ─── แก้ปัญหาไอคอนหมุดเสียใน React-Leaflet ──────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// ─── สร้างหมุดสีตามสถานะวัคซีน ───────────────────────────
const createPinIcon = (status) => {
  const colors = {
    completed: "#22C55E",
    pending: "#EAB308",
    missed: "#EF4444",
  };
  const color = colors[status] || "#6B7280";

  return L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:36px;height:46px;">
        <svg width="36" height="46" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 28 18 28s18-14.5 18-28C36 8.06 27.94 0 18 0z" fill="${color}"/>
          <circle cx="18" cy="17" r="8" fill="white"/>
          <text x="18" y="21" text-anchor="middle" font-size="11" fill="${color}" font-weight="bold">👶</text>
        </svg>
      </div>`,
    iconSize: [36, 46],
    iconAnchor: [18, 46],
    popupAnchor: [0, -46],
  });
};

// ─── Component: บินไปหาเด็กที่เลือก ───────────────────────
function FlyToChild({ child }) {
  const map = useMap();
  useEffect(() => {
    if (child?.latitude && child?.longitude) {
      map.flyTo([child.latitude, child.longitude], 17, { duration: 0.8 });
    }
  }, [child, map]);
  return null;
}

// ─── Component: ซูมให้เห็นหมุดทั้งหมด ───────────────────────
function FitBounds({ items }) {
  const map = useMap();
  useEffect(() => {
    if (items.length > 0) {
      const bounds = L.latLngBounds(items.map((c) => [c.latitude, c.longitude]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
    }
  }, [items, map]);
  return null;
}

// ═══════════════════════════════════════════════════════════
function MapPage() {
  const [children, setChildren] = useState([]);
  const [pendingVaccines, setPendingVaccines] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedChild, setSelectedChild] = useState(null);
  const [showList, setShowList] = useState(true);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };

  // ─── ดึงข้อมูล ─────────────────────────────────────────
  useEffect(() => {
    if (!token) {
      window.location.href = "/";
      return;
    }
    fetchMapData();
  }, []);

  const fetchMapData = async () => {
    try {
      const [cRes, pvRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/children", { headers }),
        axios.get("http://127.0.0.1:8000/api/pending-vaccines", { headers }),
      ]);
      setChildren(cRes.data);
      setPendingVaccines(pvRes.data);
    } catch {
      toast.error("ไม่สามารถโหลดข้อมูลแผนที่ได้");
    }
  };

  // ─── หาสถานะวัคซีนของเด็ก ─────────────────────────────
  const getChildStatus = (childId) => {
    const records = pendingVaccines.filter((v) => v.child_id === childId);
    if (records.some((v) => v.status === "missed")) return "missed";
    if (records.some((v) => v.status === "pending")) return "pending";
    return "completed";
  };

  const statusLabel = {
    completed: "ฉีดครบ",
    pending: "รอฉีด",
    missed: "พลาด",
  };

  // ─── กรองเด็กที่มีพิกัด ────────────────────────────────
  const childrenWithCoords = children.filter(
    (c) => c.latitude && c.longitude
  );

  const filteredChildren = childrenWithCoords.filter((c) => {
    if (search) {
      const t = search.toLowerCase();
      const match =
        c.first_name?.toLowerCase().includes(t) ||
        c.last_name?.toLowerCase().includes(t) ||
        c.address?.toLowerCase().includes(t) ||
        c.parent_name?.toLowerCase().includes(t);
      if (!match) return false;
    }
    if (statusFilter !== "all" && getChildStatus(c.id) !== statusFilter) {
      return false;
    }
    return true;
  });

  // ─── นำทางด้วย Google Maps ────────────────────────────
  const openNavigation = (lat, lng) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      "_blank"
    );
  };

  // ─── สถิติ ────────────────────────────────────────────
  const stats = {
    completed: childrenWithCoords.filter(
      (c) => getChildStatus(c.id) === "completed"
    ).length,
    pending: childrenWithCoords.filter(
      (c) => getChildStatus(c.id) === "pending"
    ).length,
    missed: childrenWithCoords.filter(
      (c) => getChildStatus(c.id) === "missed"
    ).length,
  };

  // ═══════════════════════════════════════════════════════
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        {/* ── Header ─────────────────────────────────── */}
        <div className="px-6 py-4 bg-white border-b flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              🗺️ แผนที่บ้านเด็ก
            </h1>
            <p className="text-gray-400 text-sm mt-0.5">
              แสดงตำแหน่งบ้านเด็กเพื่อให้อสม.ลงพื้นที่ได้สะดวก
            </p>
          </div>

          {/* สถิติย่อ */}
          <div className="flex gap-3">
            {Object.entries(stats).map(([key, val]) => (
              <div
                key={key}
                className={`px-4 py-2 rounded-xl text-center ${
                  key === "completed"
                    ? "bg-green-50 text-green-700"
                    : key === "pending"
                    ? "bg-yellow-50 text-yellow-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                <p className="text-2xl font-bold">{val}</p>
                <p className="text-xs">{statusLabel[key]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden relative">
          {/* ── ซ่อน/แสดงรายการ (มือถือ) ─────────────── */}
          <button
            onClick={() => setShowList(!showList)}
            className="lg:hidden absolute top-3 left-3 z-[1100] bg-white shadow-lg rounded-full w-10 h-10 flex items-center justify-center text-lg"
          >
            {showList ? "✕" : "☰"}
          </button>

          {/* ── Left Panel: รายการเด็ก ────────────────── */}
          <div
            className={`${
              showList ? "translate-x-0" : "-translate-x-full"
            } lg:translate-x-0 absolute lg:relative z-[1050] w-96 bg-white border-r flex flex-col transition-transform duration-300 h-full`}
          >
            {/* ค้นหา */}
            <div className="p-4 border-b space-y-3">
              <input
                type="text"
                placeholder="🔍 ค้นหาชื่อเด็ก / ที่อยู่ / ผู้ปกครอง..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />

              {/* ปุ่มกรองสถานะ */}
              <div className="flex gap-1.5">
                {[
                  { key: "all", label: "ทั้งหมด", bg: "bg-blue-500" },
                  { key: "completed", label: "ฉีดครบ", bg: "bg-green-500" },
                  { key: "pending", label: "รอฉีด", bg: "bg-yellow-500" },
                  { key: "missed", label: "พลาด", bg: "bg-red-500" },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setStatusFilter(f.key)}
                    className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition ${
                      statusFilter === f.key
                        ? `${f.bg} text-white shadow-sm`
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* รายการเด็ก */}
            <div className="flex-1 overflow-y-auto">
              {filteredChildren.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-5xl mb-3">📭</p>
                  <p className="text-gray-400 font-semibold">ไม่พบข้อมูล</p>
                  <p className="text-gray-300 text-xs mt-1">
                    เด็กอาจยังไม่มีพิกัด GPS ในระบบ
                  </p>
                </div>
              ) : (
                filteredChildren.map((c) => {
                  const status = getChildStatus(c.id);
                  const dotColor =
                    status === "completed"
                      ? "bg-green-500"
                      : status === "pending"
                      ? "bg-yellow-500"
                      : "bg-red-500";
                  const isSelected = selectedChild?.id === c.id;

                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedChild(c)}
                      className={`px-4 py-3.5 border-b cursor-pointer transition-all ${
                        isSelected
                          ? "bg-blue-50 border-l-4 border-l-blue-500"
                          : "hover:bg-gray-50 border-l-4 border-l-transparent"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${dotColor}`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm truncate">
                            {c.first_name} {c.last_name}
                          </p>
                          <p className="text-xs text-gray-400 truncate mt-0.5">
                            📍 {c.address || "ไม่ระบุที่อยู่"}
                          </p>
                          {c.parent_name && (
                            <p className="text-xs text-gray-400 truncate mt-0.5">
                              👤 ผู้ปกครอง: {c.parent_name}
                            </p>
                          )}
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                              {c.gender === "male" ? "ชาย" : "หญิง"}
                            </span>
                            {c.weight && (
                              <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                                {c.weight} kg
                              </span>
                            )}
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full ${
                                status === "completed"
                                  ? "bg-green-100 text-green-600"
                                  : status === "pending"
                                  ? "bg-yellow-100 text-yellow-600"
                                  : "bg-red-100 text-red-600"
                              }`}
                            >
                              {statusLabel[status]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* สรุปจำนวน */}
            <div className="px-4 py-3 border-t bg-gray-50 text-xs text-gray-400 flex justify-between">
              <span>
                แสดง {filteredChildren.length} / {childrenWithCoords.length} คน
              </span>
              <span>
                ไม่มีพิกัด{" "}
                {children.length - childrenWithCoords.length} คน
              </span>
            </div>
          </div>

          {/* ── Right Panel: แผนที่ ──────────────────── */}
          <div className="flex-1 relative">
            <MapContainer
              center={[13.7563, 100.5018]}
              zoom={13}
              className="w-full h-full"
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <FitBounds items={filteredChildren} />
              <FlyToChild child={selectedChild} />

              {filteredChildren.map((c) => {
                const status = getChildStatus(c.id);
                return (
                  <Marker
                    key={c.id}
                    position={[c.latitude, c.longitude]}
                    icon={createPinIcon(status)}
                    eventHandlers={{ click: () => setSelectedChild(c) }}
                  >
                    <Popup maxWidth={300} minWidth={260}>
                      <div
                        style={{ fontFamily: "sans-serif", padding: "4px 0" }}
                      >
                        {/* ชื่อเด็ก */}
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: "bold",
                            color: "#1F2937",
                            marginBottom: "6px",
                          }}
                        >
                          👶 {c.first_name} {c.last_name}
                        </div>

                        {/* รายละเอียด */}
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#6B7280",
                            lineHeight: "1.8",
                          }}
                        >
                          <p>📍 {c.address || "-"}</p>
                          {c.parent_name && <p>👤 ผู้ปกครอง: {c.parent_name}</p>}
                          {c.parent_phone && (
                            <p>📞 {c.parent_phone}</p>
                          )}
                          <p>
                            👤 เพศ:{" "}
                            {c.gender === "male" ? "ชาย" : "หญิง"}
                          </p>
                          {c.birth_date && (
                            <p>📅 เกิด: {c.birth_date}</p>
                          )}
                          {c.weight && (
                            <p>
                              ⚖️ {c.weight} kg | {c.height || "-"} cm
                            </p>
                          )}
                          <p>
                            💉 สถานะ:{" "}
                            <span
                              style={{
                                color:
                                  status === "completed"
                                    ? "#16A34A"
                                    : status === "pending"
                                    ? "#CA8A04"
                                    : "#DC2626",
                                fontWeight: "600",
                              }}
                            >
                              {statusLabel[status]}
                            </span>
                          </p>
                        </div>

                        {/* ปุ่ม */}
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            marginTop: "10px",
                          }}
                        >
                          <button
                            onClick={() =>
                              openNavigation(c.latitude, c.longitude)
                            }
                            style={{
                              flex: 1,
                              background: "#3B82F6",
                              color: "white",
                              border: "none",
                              padding: "8px",
                              borderRadius: "8px",
                              fontSize: "12px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                          >
                            🧭 นำทาง
                          </button>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${c.latitude},${c.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              flex: 1,
                              background: "#6B7280",
                              color: "white",
                              padding: "8px",
                              borderRadius: "8px",
                              fontSize: "12px",
                              fontWeight: "600",
                              textAlign: "center",
                              textDecoration: "none",
                              display: "block",
                            }}
                          >
                            📌 Google Maps
                          </a>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>

            {/* ── Legend ──────────────────────────────── */}
            <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur rounded-xl shadow-lg p-4 z-[1000]">
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                สถานะวัคซีน
              </p>
              <div className="space-y-2">
                {[
                  { color: "#22C55E", label: "ฉีดครบ" },
                  { color: "#EAB308", label: "รอฉีด" },
                  { color: "#EF4444", label: "พลาด" },
                ].map((l) => (
                  <div key={l.color} className="flex items-center gap-2.5">
                    <div
                      className="w-4 h-4 rounded-full shadow-sm"
                      style={{ background: l.color }}
                    />
                    <span className="text-sm text-gray-600">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── ปุ่มซูมทั้งหมด ─────────────────────── */}
            <button
              onClick={() => {
                const bounds = L.latLngBounds(
                  filteredChildren.map((c) => [c.latitude, c.longitude])
                );
                if (bounds.isValid()) {
                  window.dispatchEvent(
                    new CustomEvent("fitMapBounds", { detail: bounds })
                  );
                }
              }}
              className="absolute top-4 right-4 z-[1000] bg-white hover:bg-gray-50 shadow-lg rounded-xl w-10 h-10 flex items-center justify-center text-lg transition"
              title="แสดงหมุดทั้งหมด"
            >
              ⊞
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MapPage;
import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";

// แก้ไขบักไอคอนหมุด
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom || 17, { duration: 1 });
    }
  }, [center, zoom, map]);
  return null;
}

function LocationPicker({ latitude, longitude, address, onChange }) {
  const [position, setPosition] = useState(null);
  const [loadingGps, setLoadingGps] = useState(false);
  const [loadingGeo, setLoadingGeo] = useState(false);

  useEffect(() => {
    // ตรวจสอบแบบเข้มงวดว่ามีค่าจริงๆ (ไม่ใช่ null หรือ ค่าว่าง)
    if (latitude !== "" && longitude !== "") {
      setPosition([parseFloat(latitude), parseFloat(longitude)]);
    }
  }, [latitude, longitude]);

  // ─── ฟังก์ชันที่ 1: ดึง GPS จากเครื่อง (แนะนำเป็นอันดับ 1) ─────────────────
  const handleGetMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("เบราว์เซอร์นี้ไม่รองรับการระบุตำแหน่ง");
      return;
    }

    setLoadingGps(true);
    toast("กำลังหาตำแหน่ง GPS จากดาวเทียม...", { icon: "📡" });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setPosition([lat, lng]);
        onChange({ latitude: lat.toFixed(8), longitude: lng.toFixed(8) });
        toast.success(`📍 ดึงพิกัดสำเร็จ! (คลาดเคลื่อนเพียง ${Math.round(position.coords.accuracy)} เมตร)`);
        setLoadingGps(false);
      },
      (error) => {
        let msg = "ไม่สามารถดึงพิกัดได้";
        if (error.code === 1) msg = "คุณปฏิเสธการอนุญาตให้เข้าถึงตำแหน่ง กรุณาเปิดในการตั้งค่าเบราว์เซอร์";
        toast.error(msg);
        setLoadingGps(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  // ─── ฟังก์ชันที่ 2: ค้นหาพิกัดจากที่อยู่ (ใช้ Photon API ฟรี ไม่ต้อง Key) ───
  const handleSearchAddress = async () => {
    if (!address || address.trim().length < 5) {
      toast.error("กรุณากรอกที่อยู่ก่อนอย่างน้อย 5 ตัวอักษร");
      return;
    }

    setLoadingGeo(true);
    try {
      const searchQuery = `${address} ประเทศไทย`;
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&lang=th&limit=1`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.features && data.features.length > 0) {
        // ⚠️ สำคัญ: Photon จะส่งพิกัดกลับมาเป็น [Longitude, Latitude] เสมอ!
        const coords = data.features[0].geometry.coordinates;
        const lng = coords[0]; 
        const lat = coords[1];
        
        setPosition([lat, lng]);
        onChange({ 
          latitude: lat.toFixed(8), 
          longitude: lng.toFixed(8) 
        });
        toast.success("✅ พบตำแหน่งจากที่อยู่แล้ว!");
      } else {
        toast.error("ไม่พบตำแหน่ง ลองกรอกที่อยู่ให้ละเอียดขึ้น (เพิ่ม ตำบล อำเภอ จังหวัด)");
      }
    } catch (error) {
      console.error(error);
      toast.error("เกิดข้อผิดพลาดในการค้นหาที่อยู่");
    } finally {
      setLoadingGeo(false);
    }
  };

  // จับ Event การคลิกบนแผนที่
  function ClickHandler() {
    useMapEvents({
      click(e) {
        setPosition([e.latlng.lat, e.latlng.lng]);
        onChange({ latitude: e.latlng.lat.toFixed(8), longitude: e.latlng.lng.toFixed(8) });
      },
    });
    return null;
  }

  return (
    <div className="mt-2">
      {/* แถบปุ่ม */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          onClick={handleGetMyLocation}
          disabled={loadingGps}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 text-sm"
        >
          {loadingGps ? (
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : "📍"}
          {loadingGps ? "กำลังหา GPS..." : "ดึด GPS ตรงจุด (แนะนำ)"}
        </button>

        <button
          type="button"
          onClick={handleSearchAddress}
          disabled={loadingGeo}
          className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2.5 rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 text-sm"
        >
          {loadingGeo ? (
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : "🔍"}
          {loadingGeo ? "กำลังค้นหา..." : "ค้นหาจากที่อยู่ (แม่นน้อยกว่า)"}
        </button>
      </div>

      <MapContainer
        center={position || [13.7563, 100.5018]}
        zoom={position ? 17 : 12}
        className="w-full h-64 rounded-xl border z-0"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler />
        {position && <ChangeView center={position} zoom={17} />}
        {position && <Marker position={position} />}
      </MapContainer>

      {position ? (
        <p className="text-xs text-green-600 mt-2 font-semibold">
          ✅ พิกัด: {position[0].toFixed(8)}, {position[1].toFixed(8)}
        </p>
      ) : (
        <p className="text-xs text-yellow-600 mt-2">
          ⚠️ กดปุ่มเขียว "ดึด GPS ตรงจุด" เมื่อยืนอยู่หน้าบ้านจริงๆ จะได้พิกัดแม่นที่สุด
        </p>
      )}
    </div>
  );
}

export default LocationPicker;
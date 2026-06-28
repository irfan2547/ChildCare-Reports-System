import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/* ── Animated background blobs ── */
const BlobBg = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {/* Blobs */}
    <div style={{
      position:'absolute', top:'-15%', left:'-10%',
      width:'550px', height:'550px',
      background:'radial-gradient(circle, rgba(99,102,241,0.35) 0%, transparent 70%)',
      borderRadius:'50%',
      animation:'blobFloat1 8s ease-in-out infinite',
    }}/>
    <div style={{
      position:'absolute', bottom:'-15%', right:'-10%',
      width:'600px', height:'600px',
      background:'radial-gradient(circle, rgba(168,85,247,0.30) 0%, transparent 70%)',
      borderRadius:'50%',
      animation:'blobFloat2 10s ease-in-out infinite',
    }}/>
    <div style={{
      position:'absolute', top:'40%', right:'5%',
      width:'320px', height:'320px',
      background:'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)',
      borderRadius:'50%',
      animation:'blobFloat3 12s ease-in-out infinite',
    }}/>
    <div style={{
      position:'absolute', top:'10%', right:'30%',
      width:'220px', height:'220px',
      background:'radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)',
      borderRadius:'50%',
      animation:'blobFloat2 7s ease-in-out infinite reverse',
    }}/>

    {/* Dot grid overlay */}
    <div style={{
      position:'absolute', inset:0,
      backgroundImage:'radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)',
      backgroundSize:'32px 32px',
    }}/>

    {/* Floating icons */}
    {[
      { icon:'👶', top:'12%',  left:'8%',  size:'2rem', delay:'0s',   dur:'6s'  },
      { icon:'💉', top:'70%',  left:'5%',  size:'1.6rem',delay:'1.5s', dur:'8s'  },
      { icon:'🏥', top:'20%',  right:'7%', size:'1.8rem',delay:'0.8s', dur:'7s'  },
      { icon:'❤️', top:'75%',  right:'8%', size:'1.5rem',delay:'2s',   dur:'9s'  },
      { icon:'🌟', top:'45%',  left:'4%',  size:'1.4rem',delay:'3s',   dur:'5s'  },
      { icon:'🩺', top:'55%',  right:'4%', size:'1.6rem',delay:'1s',   dur:'10s' },
    ].map((f, i) => (
      <div key={i} style={{
        position:'absolute',
        top: f.top, left: f.left, right: f.right,
        fontSize: f.size,
        opacity: 0.25,
        animation:`floatIcon ${f.dur} ease-in-out ${f.delay} infinite`,
        filter:'drop-shadow(0 0 8px rgba(255,255,255,0.4))',
      }}>
        {f.icon}
      </div>
    ))}

    {/* Shimmer line across top */}
    <div style={{
      position:'absolute', top:0, left:0, right:0, height:'2px',
      background:'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
      animation:'shimmer 3s ease-in-out infinite',
    }}/>
  </div>
);

/* ── Reusable Input ── */
const InputField = ({ icon, type, name, placeholder, value, onChange, autoComplete }) => (
  <div className="flex items-center gap-3 bg-white/70 border border-white/60 rounded-xl px-4 py-3
                  focus-within:ring-2 focus-within:ring-blue-500/60 focus-within:border-blue-300
                  focus-within:bg-white transition-all duration-200 backdrop-blur-sm">
    <span className="flex-shrink-0 w-5 h-5 text-indigo-400">{icon}</span>
    <input
      type={type} name={name} placeholder={placeholder}
      value={value} onChange={onChange}
      autoComplete={autoComplete} required
      className="flex-1 min-w-0 bg-transparent text-gray-800 placeholder:text-gray-400
                 text-sm focus:outline-none"
    />
  </div>
);

const SpinIcon = () => (
  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
  </svg>
);

const EmailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5H4.5a2.25 2.25 0 00-2.25 2.25m19.5 0l-9.75 6.75L2.25 6.75"/>
  </svg>
);
const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7a4.5 4.5 0 10-9 0v3.5M3.75 10.5h16.5v10.5a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5V10.5z"/>
  </svg>
);
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
  </svg>
);

/* ── Keyframes injected once ── */
const GlobalStyles = () => (
  <style>{`
    @keyframes blobFloat1 {
      0%,100% { transform: translate(0,0) scale(1); }
      33%     { transform: translate(40px,-30px) scale(1.08); }
      66%     { transform: translate(-20px,20px) scale(0.95); }
    }
    @keyframes blobFloat2 {
      0%,100% { transform: translate(0,0) scale(1); }
      50%     { transform: translate(-35px,25px) scale(1.1); }
    }
    @keyframes blobFloat3 {
      0%,100% { transform: translate(0,0) scale(1); }
      40%     { transform: translate(20px,-40px) scale(1.05); }
      80%     { transform: translate(-15px,15px) scale(0.95); }
    }
    @keyframes floatIcon {
      0%,100% { transform: translateY(0px) rotate(0deg); }
      50%     { transform: translateY(-18px) rotate(8deg); }
    }
    @keyframes shimmer {
      0%   { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    @keyframes cardIn {
      from { opacity:0; transform: translateY(24px) scale(0.97); }
      to   { opacity:1; transform: translateY(0)    scale(1); }
    }
    .login-card {
      animation: cardIn 0.5s cubic-bezier(0.22,1,0.36,1) both;
    }
  `}</style>
);

function Login() {
  const navigate = useNavigate();
  const [showRegister, setShowRegister]   = useState(false);
  const [loginLoading, setLoginLoading]   = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [loginData, setLoginData]         = useState({ email:"", password:"" });
  const [registerData, setRegisterData]   = useState({ name:"", email:"", password:"", role:"viewer" });

  const handleLoginChange    = (e) => setLoginData({ ...loginData, [e.target.name]: e.target.value });
  const handleRegisterChange = (e) => setRegisterData({ ...registerData, [e.target.name]: e.target.value });

  const redirectByRole = (role) => {
    if (role === "admin")      navigate("/dashboard");
    else if (role === "staff") navigate("/children");
    else                       navigate("/my-children");
  };

  const handleLogin = async (e) => {
    e.preventDefault(); setLoginLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login", loginData, { headers:{ Accept:"application/json" } });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user",  JSON.stringify(res.data.user));
      redirectByRole(res.data.user.role);
    } catch (err) {
      alert(err.response?.data?.message || "เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
    } finally { setLoginLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setRegisterLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/register", registerData, { headers:{ Accept:"application/json" } });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user",  JSON.stringify(res.data.user));
      alert("สมัครสมาชิกสำเร็จ!");
      setShowRegister(false);
      redirectByRole(res.data.user.role);
    } catch (err) {
      alert(err.response?.data?.message || "เกิดข้อผิดพลาดในการสมัครสมาชิก");
    } finally { setRegisterLoading(false); }
  };

  return (
    <>
      <GlobalStyles />

      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
           style={{ background:'linear-gradient(135deg, #1e1b4b 0%, #312e81 25%, #1d4ed8 55%, #7c3aed 80%, #4c1d95 100%)' }}>

        {/* ── Animated Background ── */}
        <BlobBg />

        {/* ── LOGIN CARD ── */}
        <div className="login-card relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/20"
             style={{
               background:'rgba(255,255,255,0.92)',
               backdropFilter:'blur(24px)',
               boxShadow:'0 32px 80px -12px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.6)',
             }}>

          {/* Rainbow top bar */}
          <div style={{ height:'3px', background:'linear-gradient(90deg,#6366f1,#3b82f6,#06b6d4,#10b981,#f59e0b,#ef4444,#ec4899,#8b5cf6)' }}/>

          <div className="px-8 py-9">
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-5">
                <div style={{ animation:'blobFloat2 3s ease-in-out infinite' }}>
                  <svg width="100" height="100" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg"
                       style={{ filter:'drop-shadow(0 8px 24px rgba(99,102,241,0.4))' }}>
                    <circle cx="100" cy="100" r="90" fill="url(#lg1)"/>
                    <rect x="60" y="55" width="80" height="100" rx="10" fill="white" stroke="#C7D2FE" strokeWidth="2"/>
                    <rect x="65" y="65" width="70" height="80" rx="4" fill="#EEF2FF"/>
                    <path d="M100 75 C93 75 88 80 88 86 C88 95 100 110 100 110 C100 110 112 95 112 86 C112 80 107 75 100 75Z" fill="#EF4444"/>
                    <circle cx="100" cy="86" r="5" fill="white"/>
                    <path d="M75 130 L85 130 L90 120 L95 140 L100 125 L105 135 L110 130 L125 130" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="140" cy="50" r="18" fill="#FCD34D"/>
                    <circle cx="135" cy="46" r="2" fill="#92400E"/>
                    <circle cx="145" cy="46" r="2" fill="#92400E"/>
                    <path d="M136 52 Q140 56 144 52" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                    <path d="M125 68 C125 68 140 80 155 68 L158 110 L122 110 Z" fill="#34D399"/>
                    <circle cx="118" cy="85" r="6" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1"/>
                    <defs>
                      <linearGradient id="lg1" x1="100" y1="0" x2="100" y2="200" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#C7D2FE"/><stop offset="1" stopColor="#E0E7FF"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight"
                  style={{ background:'linear-gradient(135deg,#4f46e5,#7c3aed)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                ChildCare System
              </h1>
              <p className="text-gray-400 mt-1.5 text-sm">ระบบจัดการข้อมูลเด็กและวัคซีน</p>

              {/* Divider */}
              <div className="flex items-center gap-3 mt-6">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent to-indigo-200"/>
                <span className="text-xs text-indigo-300 font-medium tracking-widest uppercase">เข้าสู่ระบบ</span>
                <div className="flex-1 h-px bg-gradient-to-l from-transparent to-indigo-200"/>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <InputField icon={<EmailIcon/>} type="email" name="email"
                placeholder="อีเมล" value={loginData.email}
                onChange={handleLoginChange} autoComplete="email"/>
              <InputField icon={<LockIcon/>} type="password" name="password"
                placeholder="รหัสผ่าน" value={loginData.password}
                onChange={handleLoginChange} autoComplete="current-password"/>

              <button type="submit" disabled={loginLoading}
                className="w-full py-3.5 mt-1 text-white font-semibold rounded-xl
                           flex items-center justify-center gap-2 text-sm
                           hover:scale-[1.02] active:scale-[0.98]
                           transition-all duration-200
                           disabled:opacity-70 disabled:hover:scale-100"
                style={{
                  background:'linear-gradient(135deg,#4f46e5,#7c3aed)',
                  boxShadow:'0 8px 24px -4px rgba(99,102,241,0.5), 0 0 0 1px rgba(99,102,241,0.3)',
                }}>
                {loginLoading ? <><SpinIcon/>กำลังเข้าสู่ระบบ...</> : "เข้าสู่ระบบ"}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-gray-400">
              ยังไม่มีบัญชี?{" "}
              <button onClick={() => setShowRegister(true)}
                className="font-bold hover:underline transition-colors"
                style={{ color:'#6366f1' }}>
                สมัครใช้งานฟรี
              </button>
            </p>
          </div>
        </div>

        {/* ── REGISTER MODAL ── */}
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300
          ${showRegister ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
          style={{ background: showRegister ? 'rgba(15,23,42,0.7)' : 'transparent', backdropFilter: showRegister ? 'blur(6px)' : 'none' }}>

          <div className={`w-full max-w-lg rounded-3xl overflow-hidden
                          transform transition-all duration-300
                          ${showRegister ? "scale-100 translate-y-0" : "scale-95 translate-y-8"}`}
               style={{
                 background:'rgba(255,255,255,0.97)',
                 boxShadow:'0 32px 80px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.2)',
               }}>

            {/* Rainbow top bar */}
            <div style={{ height:'3px', background:'linear-gradient(90deg,#8b5cf6,#6366f1,#3b82f6,#06b6d4)' }}/>

            <div className="px-8 py-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-gray-800">สมัครสมาชิกผู้ปกครอง</h2>
                  <p className="text-gray-400 text-sm mt-1">กรอกข้อมูลเพื่อติดตามข้อมูลบุตรของคุณ</p>
                </div>
                <button onClick={() => setShowRegister(false)}
                  className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full
                             bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors text-lg font-bold">
                  ✕
                </button>
              </div>

              {/* Security notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex gap-3">
                <span className="text-xl flex-shrink-0">🛡️</span>
                <div>
                  <p className="text-sm font-bold text-amber-800">ระบบความปลอดภัย</p>
                  <p className="text-xs text-amber-600 mt-0.5">
                    การสมัครผ่านหน้านี้จะถูกกำหนดสิทธิ์เป็น <span className="font-bold">ผู้ใช้งาน</span> โดยอัตโนมัติ
                    หากคุณเป็นเจ้าหน้าที่ กรุณาติดต่อผู้ดูแลระบบ (Admin)
                  </p>
                </div>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <InputField icon={<UserIcon/>}  type="text"     name="name"     placeholder="ชื่อ-นามสกุล" value={registerData.name}     onChange={handleRegisterChange}/>
                <InputField icon={<EmailIcon/>} type="email"    name="email"    placeholder="อีเมล"         value={registerData.email}    onChange={handleRegisterChange}/>
                <InputField icon={<LockIcon/>}  type="password" name="password" placeholder="รหัสผ่าน"     value={registerData.password} onChange={handleRegisterChange}/>

                <div className="pt-2 space-y-3">
                  <button type="submit" disabled={registerLoading}
                    className="w-full py-3.5 text-white font-semibold rounded-xl
                               flex items-center justify-center gap-2 text-sm
                               hover:scale-[1.02] active:scale-[0.98]
                               transition-all duration-200
                               disabled:opacity-70 disabled:hover:scale-100"
                    style={{
                      background:'linear-gradient(135deg,#6366f1,#8b5cf6)',
                      boxShadow:'0 8px 24px -4px rgba(99,102,241,0.4)',
                    }}>
                    {registerLoading ? <><SpinIcon/>กำลังสมัครสมาชิก...</> : "สมัครเป็นผู้ปกครอง"}
                  </button>
                  <button type="button" onClick={() => setShowRegister(false)}
                    className="w-full py-3.5 bg-gray-100 text-gray-500 font-semibold rounded-xl
                               hover:bg-gray-200 hover:text-gray-700 transition-colors text-sm">
                    ย้อนกลับ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
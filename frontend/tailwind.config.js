/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sarabun', 'sans-serif'],
      },
      colors: {
        // 1. สีหลัก (Primary) - ตั้งชื่อว่า primary เพื่อความเข้าใจง่าย
        // จำกัดเฉพาะเฉดะที่ใช้งานจริง ไม่ต้องมี 50-900 ทั้งหมด
        primary: {
          50: '#eff6ff',   // พื้นหลังปุ่มเบา ๆ หรือ Badge
          500: '#3b82f6',  // สำหรับ Hover
          600: '#2563eb',  // สีหลัก (ปุ่ม, ลิงก์)
          700: '#1d4ed8',  // สำหรับ Active (กดลงไป)
        },
        
        // 2. สีกลาง (Neutral) - แมปคำว่า neutral ไปยัง slate ของ Tailwind
        // ทำให้เรียกใช้งานได้สั้นลง เช่น bg-neutral-100, text-neutral-900
        neutral: {
          DEFAULT: '#64748b', // slate-500 ใช้สำหรับข้อความรอง
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',   // ดำสุดสำหรับ Dark mode
        },
      },
    },
  },
  plugins: [],
}
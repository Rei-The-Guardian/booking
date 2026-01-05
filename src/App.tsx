import { Toaster } from "@/components/ui/toaster";
import { BookingForm } from "@/components/BookingForm";
import { LayoutDashboard } from "lucide-react"; // ไอคอนสวยๆ

function App() {
  return (
    // 1. พื้นหลังไล่สี (Gradient) ให้ดูมีมิติ
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100">
      
      {/* 2. Navbar ด้านบน */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <LayoutDashboard size={20} />
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">
              Booking<span className="text-indigo-600">Pro</span>
            </span>
          </div>
          <div className="text-sm text-slate-500 font-medium">
            ระบบจองห้องประชุมออนไลน์
          </div>
        </div>
      </nav>

      {/* 3. เนื้อหาหลัก */}
      <main className="max-w-5xl mx-auto p-6 md:p-10">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">ยินดีต้อนรับ 👋</h1>
          <p className="text-slate-500">
            เลือกวันและเวลาที่ต้องการใช้งานห้องประชุมได้เลยครับ
          </p>
        </div>
        
        <BookingForm />
      </main>
      
      <Toaster />
    </div>
  );
}

export default App;
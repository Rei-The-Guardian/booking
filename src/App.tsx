import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { BookingForm } from "@/components/BookingForm";
import { ScheduleView } from "@/components/ScheduleView";
import { Dashboard } from "@/components/Dashboard";
import { HistoryView } from "@/components/HistoryView"; // <--- 1. เพิ่ม Import หน้านี้
import { LayoutDashboard, CalendarDays, PlusCircle, PieChart, History } from "lucide-react"; // <--- 2. เพิ่ม icon History
import { Button } from "@/components/ui/button";

// 3. เพิ่ม type 'history' เข้าไป
type PageView = 'booking' | 'schedule' | 'dashboard' | 'history';

function App() {
  const [view, setView] = useState<PageView>('booking');

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100">
      
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('booking')}>
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <LayoutDashboard size={20} />
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">
              Booking<span className="text-indigo-600">Pro</span>
            </span>
          </div>

          {/* Menu Buttons */}
          <div className="flex gap-1 md:gap-2">
            <Button 
              variant={view === 'booking' ? 'default' : 'ghost'} 
              className={view === 'booking' ? 'bg-indigo-600' : 'text-slate-600'}
              onClick={() => setView('booking')}
            >
              <PlusCircle className="mr-2 h-4 w-4" /> <span className="hidden md:inline">จองห้อง</span>
            </Button>
            
            <Button 
              variant={view === 'schedule' ? 'default' : 'ghost'}
              className={view === 'schedule' ? 'bg-emerald-600 hover:bg-emerald-700' : 'text-slate-600'}
              onClick={() => setView('schedule')}
            >
              <CalendarDays className="mr-2 h-4 w-4" /> <span className="hidden md:inline">ตาราง</span>
            </Button>

            <Button 
              variant={view === 'dashboard' ? 'default' : 'ghost'}
              className={view === 'dashboard' ? 'bg-pink-600 hover:bg-pink-700' : 'text-slate-600'}
              onClick={() => setView('dashboard')}
            >
              <PieChart className="mr-2 h-4 w-4" /> <span className="hidden md:inline">รายงาน</span>
            </Button>

            {/* ปุ่มประวัติ (History) */}
            <Button 
              variant={view === 'history' ? 'default' : 'ghost'}
              className={view === 'history' ? 'bg-orange-500 hover:bg-orange-600' : 'text-slate-600'}
              onClick={() => setView('history')}
            >
              <History className="mr-2 h-4 w-4" /> <span className="hidden md:inline">ประวัติ</span>
            </Button>
          </div>

        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 md:p-10">
        
        {/* Header Text เปลี่ยนตามหน้า */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            {view === 'booking' && 'จองห้องประชุม 📝'}
            {view === 'schedule' && 'ตารางการใช้งานห้อง 📅'}
            {view === 'dashboard' && 'สรุปภาพรวม (Analytics) 📊'}
            {/* 4. เพิ่มข้อความหัวข้อของหน้าประวัติ */}
            {view === 'history' && 'ประวัติการจอง & ยกเลิก 🕒'}
          </h1>
          <p className="text-slate-500 mt-1">
            {view === 'booking' && 'กรอกข้อมูลด้านล่างเพื่อทำการจองห้องประชุม'}
            {view === 'schedule' && 'ตรวจสอบคิวว่างของแต่ละห้องได้จากตารางด้านล่าง'}
            {view === 'dashboard' && 'สถิติการใช้งานห้องประชุมแยกตามช่วงเวลาและแผนก'}
            {view === 'history' && 'ค้นหาข้อมูลย้อนหลัง หรือกดยกเลิกรายการจองที่ยังมาไม่ถึง'}
          </p>
        </div>

        {/* Conditional Rendering */}
        <div className="animate-in fade-in zoom-in duration-300">
          {view === 'booking' && <BookingForm />}
          {view === 'schedule' && <ScheduleView />}
          {view === 'dashboard' && <Dashboard />}
          {/* 5. เพิ่มการแสดงผลหน้า HistoryView */}
          {view === 'history' && <HistoryView />}
        </div>

      </main>
      
      <Toaster />
    </div>
  );
}

export default App;
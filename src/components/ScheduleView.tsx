import { useState, useEffect } from "react";
import { format, addDays, subDays, isSameDay, parseISO, differenceInMinutes, getHours, getMinutes } from "date-fns";
import { th } from "date-fns/locale"; // นำเข้าภาษาไทย
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

// Interface ให้ตรงกับข้อมูลจริง
interface Room {
  id: string;
  name: string;
}

interface Booking {
  id: string;
  room_id: string;
  user_name: string;
  department: string;
  start_time: string;
  end_time: string;
  status: string;
}

export function ScheduleView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL;

  // ฟังก์ชันดึงข้อมูล (แยกออกมาเพื่อให้เรียกซ้ำได้)
  const fetchData = async () => {
    try {
      const [roomsRes, bookingsRes] = await Promise.all([
        fetch(`${API_URL}?action=getRooms`).then(res => res.json()),
        fetch(`${API_URL}?action=getBookings`).then(res => res.json())
      ]);

      if (roomsRes.status === 'success') setRooms(roomsRes.data);
      if (bookingsRes.status === 'success') setBookings(bookingsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // 1. ดึงข้อมูลตอนเปิดหน้า และตั้งเวลาดึงใหม่ทุก 10 วินาที (Real-time polling)
  useEffect(() => {
    fetchData(); // ดึงรอบแรกทันที

    const intervalId = setInterval(() => {
      console.log("Auto-refreshing schedule...");
      fetchData(); // ดึงใหม่ทุกๆ 10 วินาที
    }, 10000); 

    return () => clearInterval(intervalId); // Clear เมื่อปิดหน้า
  }, []);

  // --- Logic คำนวณความกว้างแถบสี ---
  const START_HOUR = 8; // 08:00
  const END_HOUR = 18;  // 18:00
  const TOTAL_HOURS = END_HOUR - START_HOUR;

  const getPositionStyle = (startStr: string, endStr: string) => {
    const start = parseISO(startStr);
    const end = parseISO(endStr);
    
    // คำนวณตำแหน่งเริ่มต้น (นาที)
    let startMinutes = (getHours(start) * 60 + getMinutes(start)) - (START_HOUR * 60);
    // ถ้าเริ่มก่อน 8 โมง ให้ตัดมาเริ่มที่ 0
    if (startMinutes < 0) startMinutes = 0;

    // คำนวณความยาว (นาที)
    let durationMinutes = differenceInMinutes(end, start);
    
    // แปลงเป็น % เทียบกับความกว้างทั้งหมด
    const totalMinutes = TOTAL_HOURS * 60;
    const leftPercent = (startMinutes / totalMinutes) * 100;
    const widthPercent = (durationMinutes / totalMinutes) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${widthPercent}%`
    };
  };

  // กรอง Booking เฉพาะวันปัจจุบัน และเรียงลำดับห้อง
  const todaysBookings = bookings.filter(b => 
    isSameDay(parseISO(b.start_time), currentDate) && b.status !== 'cancelled'
  );

  return (
    <Card className="shadow-xl border-t-4 border-emerald-500 bg-white">
      {/* Header */}
      <CardHeader className="border-b pb-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-emerald-700 text-xl">
            <CalendarIcon className="w-6 h-6" />
            ตารางการใช้ห้อง
            {loading && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
          </CardTitle>
          
          <div className="flex items-center gap-4 bg-slate-100 p-2 rounded-lg shadow-inner">
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subDays(currentDate, 1))}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="text-lg font-bold text-slate-700 w-48 text-center">
              {format(currentDate, "d MMM yyyy", { locale: th })} {/* แสดงวันที่ไทย */}
            </div>
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addDays(currentDate, 1))}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0 overflow-x-auto">
        <div className="min-w-[900px]"> {/* กันตารางบีบเกินไป */}
          
          {/* 1. Time Timeline Header */}
          <div className="flex border-b bg-slate-50 sticky top-0 z-20">
            <div className="w-48 flex-shrink-0 p-3 font-bold text-slate-500 border-r text-center bg-slate-50">
              ห้อง / เวลา
            </div>
            <div className="flex-1 relative h-10">
              {Array.from({ length: TOTAL_HOURS + 1 }).map((_, i) => (
                <div 
                  key={i} 
                  className="absolute text-xs font-medium text-slate-400 -ml-2 transform -translate-x-1/2"
                  style={{ left: `${(i / TOTAL_HOURS) * 100}%`, top: '8px' }}
                >
                  {START_HOUR + i}:00
                </div>
              ))}
            </div>
          </div>

          {/* 2. Room Rows */}
          {rooms.map((room) => (
            <div key={room.id} className="flex border-b hover:bg-slate-50/50 transition-colors h-24 relative group">
              
              {/* ชื่อห้อง */}
              <div className="w-48 flex-shrink-0 p-4 border-r flex flex-col justify-center bg-white sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                <span className="font-bold text-slate-800 text-lg">{room.name}</span>
                <span className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                   🟢 Available
                </span>
              </div>

              {/* Grid Area */}
              <div className="flex-1 relative bg-white">
                {/* เส้นประรายชั่วโมง */}
                {Array.from({ length: TOTAL_HOURS }).map((_, i) => (
                  <div 
                    key={i} 
                    className="absolute h-full border-r border-slate-100"
                    style={{ left: `${((i + 1) / TOTAL_HOURS) * 100}%` }}
                  />
                ))}

                {/* --- Render แถบการจอง --- */}
                {todaysBookings
                  .filter(b => b.room_id === room.id)
                  .map(booking => {
                     const style = getPositionStyle(booking.start_time, booking.end_time);
                     return (
                       <div
                         key={booking.id}
                         className="absolute top-2 bottom-2 bg-emerald-100 border-l-4 border-emerald-500 rounded-r-md px-3 py-1 shadow-sm overflow-hidden hover:shadow-md hover:bg-emerald-200 transition-all cursor-pointer z-0 hover:z-20"
                         style={style}
                         // Tooltip แบบ Native
                         title={`ผู้จอง: ${booking.user_name}\nแผนก: ${booking.department}\nเวลา: ${format(parseISO(booking.start_time), 'HH:mm')} - ${format(parseISO(booking.end_time), 'HH:mm')}`}
                       >
                         {/* รายละเอียดในแถบ */}
                         <div className="font-bold text-emerald-900 text-xs truncate flex items-center gap-1">
                           <User className="w-3 h-3" /> {booking.user_name}
                         </div>
                         <div className="text-emerald-700 text-[10px] truncate flex items-center gap-1 mt-0.5">
                            <Briefcase className="w-3 h-3" /> {booking.department}
                         </div>
                         <div className="text-emerald-600 text-[10px] truncate mt-0.5">
                            {format(parseISO(booking.start_time), 'HH:mm')} - {format(parseISO(booking.end_time), 'HH:mm')}
                         </div>
                       </div>
                     );
                  })
                }
              </div>
            </div>
          ))}
          
          {/* กรณีไม่มีห้อง */}
          {rooms.length === 0 && !loading && (
             <div className="p-12 text-center text-slate-400">
                ไม่พบข้อมูลห้องประชุม หรือ เชื่อมต่อฐานข้อมูลไม่ได้
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
import { useState, useEffect } from "react";
import { format } from "date-fns";
// เพิ่มไอคอน Mail และ Briefcase สำหรับ Email/Department
import { Calendar as CalendarIcon, Loader2, Clock, Users, User, Building2, Mail, Briefcase } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

// Type Definitions
interface Room {
  id: string;
  name: string;
}

export function BookingForm() {
  // --- STATE ---
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  
  // State ข้อมูลผู้จอง (เพิ่ม Email & Department)
  const [name, setName] = useState("");
  const [email, setEmail] = useState(""); 
  const [department, setDepartment] = useState("");

  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const API_URL = import.meta.env.VITE_API_URL;

  // 1. Fetch Rooms
  useEffect(() => {
    fetch(`${API_URL}?action=getRooms`)
      .then((res) => res.json())
      .then((json) => {
        if (json.status === "success") setRooms(json.data);
      });
  }, []);

  // 2. Submit Logic
  const handleSubmit = async () => {
    // Validation: เช็คให้ครบทุกช่อง
    if (!date || !selectedRoom || !name || !email || !department) {
      toast({
        variant: "destructive",
        title: "กรุณากรอกข้อมูลให้ครบ",
        description: "ชื่อ, อีเมล, แผนก, ห้อง และเวลา ต้องระบุให้ครบถ้วน",
      });
      return;
    }

    setLoading(true);

    try {
      // Payload ใหม่: ส่งข้อมูลครบถ้วน
      const payload = {
        action: "createBooking",
        user_name: name,        // ชื่อ
        user_email: email,      // อีเมล
        department: department, // แผนก
        room_id: selectedRoom,
        start_time: format(date, "yyyy-MM-dd") + " " + startTime,
        end_time: format(date, "yyyy-MM-dd") + " " + endTime,
      };

      const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      
      const result = await response.json();

      if (result.status === "success") {
        toast({
          title: "✅ จองสำเร็จ!",
          description: "บันทึกข้อมูลลง Google Sheet เรียบร้อย",
        });
        // Clear Form
        setName("");
        setEmail("");
        setDepartment("");
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "เกิดข้อผิดพลาด",
        description: error.message || "ไม่สามารถเชื่อมต่อ Server ได้",
      });
    } finally {
      setLoading(false);
    }
  };

  // Logic ป้องกันวันหยุด
  const isWeekend = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  // --- UI PART ---
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      
      {/* ส่วนที่ 1: ปฏิทิน (ธีมสี Indigo) */}
      <Card className="flex-1 shadow-xl border-t-4 border-indigo-500 bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-700 text-xl">
            <CalendarIcon className="w-6 h-6" />
            เลือกวันที่ต้องการจอง
          </CardTitle>
          <CardDescription className="text-slate-500">
            *ระบบเปิดให้บริการ จันทร์ - ศุกร์ เท่านั้น (สีจาง = จองไม่ได้)
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center p-6">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            disabled={isWeekend}
            className="rounded-lg border shadow-sm p-4 bg-white"
            classNames={{
              head_cell: "text-indigo-600 font-bold pt-2",
              day_selected: "bg-indigo-600 text-white hover:bg-indigo-600 focus:bg-indigo-600",
              day_today: "bg-slate-100 text-slate-900 font-bold",
            }}
          />
        </CardContent>
      </Card>

      {/* ส่วนที่ 2: แบบฟอร์ม (ธีมสี Pink/Violet) */}
      <Card className="flex-1 shadow-xl border-t-4 border-pink-500 bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-pink-600 text-xl">
            <Building2 className="w-6 h-6" />
            รายละเอียดการจอง
          </CardTitle>
          <CardDescription>กรอกข้อมูลด้านล่างให้ครบถ้วน</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          
          {/* เลือกห้อง */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-slate-700 font-medium">
              <Users className="w-4 h-4 text-pink-500" /> เลือกห้องประชุม
            </Label>
            <Select onValueChange={setSelectedRoom}>
              <SelectTrigger className="h-11 border-slate-300 focus:ring-pink-500">
                <SelectValue placeholder="-- กรุณาเลือกห้อง --" />
              </SelectTrigger>
              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem key={room.id} value={room.id} className="cursor-pointer">
                    <span className="font-medium">{room.name}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* เวลาเริ่ม-จบ */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-slate-700 font-medium">
                <Clock className="w-4 h-4 text-pink-500" /> เวลาเริ่ม
              </Label>
              <Input 
                type="time" 
                className="h-11 border-slate-300 focus:ring-pink-500"
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-slate-700 font-medium">
                <Clock className="w-4 h-4 text-pink-500" /> เวลาสิ้นสุด
              </Label>
              <Input 
                type="time" 
                className="h-11 border-slate-300 focus:ring-pink-500"
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)} 
              />
            </div>
          </div>

          <div className="border-t border-slate-100 my-2"></div>

          {/* ชื่อผู้จอง */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-slate-700 font-medium">
              <User className="w-4 h-4 text-pink-500" /> ชื่อผู้จอง
            </Label>
            <Input 
              className="h-11 border-slate-300 focus:ring-pink-500"
              placeholder="เช่น: สมชาย ใจดี" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
            />
          </div>

          {/* อีเมล (เพิ่มใหม่) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-slate-700 font-medium">
              <Mail className="w-4 h-4 text-pink-500" /> อีเมลติดต่อ
            </Label>
            <Input 
              type="email"
              className="h-11 border-slate-300 focus:ring-pink-500"
              placeholder="name@company.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>

          {/* แผนก (เพิ่มใหม่) */}
          <div className="space-y-2">
             <Label className="flex items-center gap-2 text-slate-700 font-medium">
              <Briefcase className="w-4 h-4 text-pink-500" /> แผนก
            </Label>
            <Select onValueChange={setDepartment}>
              <SelectTrigger className="h-11 border-slate-300 focus:ring-pink-500">
                <SelectValue placeholder="-- เลือกแผนก --" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IT">IT / Programmer</SelectItem>
                <SelectItem value="HR">Human Resources (HR)</SelectItem>
                <SelectItem value="Sales">Sales & Marketing</SelectItem>
                <SelectItem value="Accounting">Accounting / Finance</SelectItem>
                <SelectItem value="Management">Management / Executive</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* ปุ่ม Submit */}
          <Button 
            className="w-full h-12 text-lg font-medium bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 transition-all shadow-lg shadow-indigo-200 mt-4" 
            onClick={handleSubmit} 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> กำลังบันทึกข้อมูล...
              </>
            ) : (
              "ยืนยันการจองห้อง"
            )}
          </Button>

        </CardContent>
      </Card>
    </div>
  );
}
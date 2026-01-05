import { useState, useEffect } from "react";
import { Search, Trash2, Calendar, Clock, AlertCircle, LockKeyhole, User, KeyRound } from "lucide-react";
import { format, parseISO, isFuture } from "date-fns";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface Booking {
  id: string;
  room_id: string;
  user_name: string;
  user_email: string;
  department: string;
  start_time: string;
  status: string;
}

export function HistoryView() {
  // --- Data State ---
  const [searchTerm, setSearchTerm] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  
  // --- Admin & Login State ---
  const [isAdmin, setIsAdmin] = useState(false); // สถานะว่าเป็น Admin หรือยัง
  const [isLoginOpen, setIsLoginOpen] = useState(false); // เปิด/ปิด หน้าต่าง Login
  const [isConfirmOpen, setIsConfirmOpen] = useState(false); // เปิด/ปิด หน้าต่างยืนยันลบ
  const [targetId, setTargetId] = useState<string | null>(null); // ID ที่กำลังจะลบ
  
  // Login Form State
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const { toast } = useToast();
  const API_URL = import.meta.env.VITE_API_URL;

  // 1. Fetch Data
  const fetchBookings = () => {
    setLoading(true);
    fetch(`${API_URL}?action=getBookings`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success') {
          const sorted = json.data.sort((a: Booking, b: Booking) => 
            new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
          );
          setBookings(sorted);
          setFilteredBookings(sorted);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // 2. Search Logic
  useEffect(() => {
    const lowerTerm = searchTerm.toLowerCase();
    const results = bookings.filter(b => 
      b.user_name.toLowerCase().includes(lowerTerm) || 
      b.user_email.toLowerCase().includes(lowerTerm) ||
      b.department.toLowerCase().includes(lowerTerm)
    );
    setFilteredBookings(results);
  }, [searchTerm, bookings]);

  // --- 3. LOGIN & DELETE LOGIC (หัวใจสำคัญ) ---

  // เมื่อกดปุ่มถังขยะ
  const initiateDelete = (id: string) => {
    setTargetId(id);
    if (isAdmin) {
      // ถ้าเป็น Admin แล้ว -> เปิดหน้ายืนยันลบเลย
      setIsConfirmOpen(true);
    } else {
      // ถ้ายังไม่เป็น -> เปิดหน้า Login
      setUsername(""); // เคลียร์ค่าเดิม
      setPassword("");
      setIsLoginOpen(true);
    }
  };

  // เมื่อกดปุ่ม Login ใน Dialog
  const handleLogin = () => {
    if (username === "admin" && password === "admin1234") {
      setIsAdmin(true);       // จำว่าเป็น Admin แล้ว
      setIsLoginOpen(false);  // ปิดหน้า Login
      setIsConfirmOpen(true); // เปิดหน้ายืนยันลบต่อทันที
      
      toast({
        title: "🔓 เข้าสู่ระบบ Admin สำเร็จ",
        description: "คุณสามารถจัดการข้อมูลได้แล้ว",
        className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
    } else {
      toast({
        variant: "destructive",
        title: "รหัสผ่านไม่ถูกต้อง",
        description: "กรุณาลองใหม่อีกครั้ง (Hint: admin / admin1234)",
      });
    }
  };

  // เมื่อยืนยันการลบจริงๆ (Confirm Delete)
  const confirmDelete = async () => {
    if (!targetId) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({
          action: 'cancelBooking',
          booking_id: targetId
        })
      });
      const result = await response.json();

      if (result.status === 'success') {
        toast({ title: "✅ ยกเลิกสำเร็จ", description: "รายการจองถูกยกเลิกเรียบร้อยแล้ว" });
        fetchBookings(); // Reload data
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "ไม่สามารถยกเลิกได้" });
    } finally {
      setIsConfirmOpen(false);
      setTargetId(null);
    }
  };

  return (
    <Card className="shadow-xl border-t-4 border-orange-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-600">
          <Clock className="w-6 h-6" /> ประวัติการจอง (History & CRM)
        </CardTitle>
        <CardDescription>
          {isAdmin 
            ? <span className="text-emerald-600 font-bold flex items-center gap-1"><LockKeyhole className="w-3 h-3"/> Admin Mode: Active</span> 
            : "ค้นหาประวัติการจอง หรือ ยกเลิกรายการจอง (ต้องใช้รหัส Admin)"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Search Box */}
        <div className="flex gap-2 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="ค้นหาชื่อ, อีเมล หรือ แผนก..." 
            className="pl-10 h-10 text-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Table */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>ผู้จอง</TableHead>
                <TableHead>ห้อง</TableHead>
                <TableHead>วัน-เวลา</TableHead>
                <TableHead>สถานะ</TableHead>
                <TableHead className="text-right">จัดการ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24 text-slate-500">
                    กำลังโหลดข้อมูล...
                  </TableCell>
                </TableRow>
              ) : filteredBookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24 text-slate-500">
                    ไม่พบข้อมูล
                  </TableCell>
                </TableRow>
              ) : (
                filteredBookings.map((booking) => {
                  const startDate = parseISO(booking.start_time);
                  const isCancellable = isFuture(startDate) && booking.status !== 'cancelled';
                  
                  return (
                    <TableRow key={booking.id} className="hover:bg-slate-50">
                      <TableCell>
                        <div className="font-medium">{booking.user_name}</div>
                        <div className="text-xs text-slate-500">{booking.user_email}</div>
                        <Badge variant="outline" className="mt-1 text-[10px]">{booking.department}</Badge>
                      </TableCell>
                      <TableCell className="font-bold text-slate-700">
                        {booking.room_id} 
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="w-3 h-3 text-slate-400" /> 
                          {format(startDate, "dd/MM/yyyy")}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                          <Clock className="w-3 h-3" />
                          {format(startDate, "HH:mm")} - {format(parseISO(booking.end_time), "HH:mm")}
                        </div>
                      </TableCell>
                      <TableCell>
                        {booking.status === 'confirmed' ? (
                          <Badge className="bg-emerald-500 hover:bg-emerald-600">Confirmed</Badge>
                        ) : (
                          <Badge variant="destructive">Cancelled</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {isCancellable && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => initiateDelete(booking.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-1" /> ยกเลิก
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* --- Dialog 1: Fake Login --- */}
      <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <div className="mx-auto bg-slate-100 p-3 rounded-full mb-2">
               <LockKeyhole className="w-6 h-6 text-slate-600" />
            </div>
            <DialogTitle className="text-center text-xl">Admin Login</DialogTitle>
            <DialogDescription className="text-center">
              กรุณายืนยันตัวตนเพื่อทำการยกเลิกข้อมูล
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input 
                  id="username" 
                  placeholder="admin" 
                  className="pl-9"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()} // กด Enter เพื่อ Login
                />
              </div>
            </div>
          </div>
          <DialogFooter>
             <Button className="w-full bg-slate-900 hover:bg-slate-800" onClick={handleLogin}>
               เข้าสู่ระบบ
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- Dialog 2: Confirm Delete --- */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" /> ยืนยันการยกเลิก?
            </AlertDialogTitle>
            <AlertDialogDescription>
              คุณกำลังจะยกเลิกการจองนี้ การกระทำนี้ไม่สามารถย้อนกลับได้
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ปิด</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={confirmDelete}
            >
              ยืนยันยกเลิก
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </Card>
  );
}
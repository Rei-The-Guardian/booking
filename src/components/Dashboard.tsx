import { useEffect, useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Users, Trophy, TrendingUp, Loader2 } from "lucide-react";

// --- COLORS (ธีมสีสวยๆ) ---
const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'];

interface Booking {
  id: string;
  room_id: string;
  department: string;
  start_time: string;
}

export function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    popularRoom: "-",
    topDept: "-"
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [pieData, setPieData] = useState<any[]>([]);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    // ดึงข้อมูล Bookings มาคำนวณ
    fetch(`${API_URL}?action=getBookings`)
      .then(res => res.json())
      .then(json => {
        if (json.status === 'success') {
          const data: Booking[] = json.data;
          setBookings(data);
          calculateStats(data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // ฟังก์ชันคำนวณตัวเลขและจัดเตรียมข้อมูลกราฟ
  const calculateStats = (data: Booking[]) => {
    // 1. KPI: Total
    const total = data.length;

    // 2. KPI: Popular Room
    const roomCount: Record<string, number> = {};
    data.forEach(b => roomCount[b.room_id] = (roomCount[b.room_id] || 0) + 1);
    // หาห้องที่ค่ามากสุด
    const popularRoomId = Object.keys(roomCount).reduce((a, b) => roomCount[a] > roomCount[b] ? a : b, "-");
    
    // 3. KPI: Top Department & Pie Chart Data
    const deptCount: Record<string, number> = {};
    data.forEach(b => deptCount[b.department] = (deptCount[b.department] || 0) + 1);
    const topDept = Object.keys(deptCount).reduce((a, b) => deptCount[a] > deptCount[b] ? a : b, "-");

    const pData = Object.keys(deptCount).map(dept => ({
      name: dept,
      value: deptCount[dept]
    }));

    // 4. Bar Chart: Bookings per Day (Mon-Fri)
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayCount = { "Monday": 0, "Tuesday": 0, "Wednesday": 0, "Thursday": 0, "Friday": 0 };

    data.forEach(b => {
      const date = new Date(b.start_time);
      const dayName = days[date.getDay()];
      if (dayCount[dayName as keyof typeof dayCount] !== undefined) {
        dayCount[dayName as keyof typeof dayCount]++;
      }
    });

    const cData = Object.keys(dayCount).map(key => ({
      name: key, // Monday, Tuesday...
      bookings: dayCount[key as keyof typeof dayCount]
    }));

    setStats({ total, popularRoom: popularRoomId, topDept });
    setChartData(cData);
    setPieData(pData);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mr-2" /> กำลังประมวลผลข้อมูล...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* --- Row 1: KPI Cards --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-md border-l-4 border-l-indigo-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">ยอดจองทั้งหมด</CardTitle>
            <Activity className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">{stats.total} ครั้ง</div>
            <p className="text-xs text-slate-400 mt-1">+12% จากเดือนที่แล้ว</p>
          </CardContent>
        </Card>

        <Card className="shadow-md border-l-4 border-l-pink-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">ห้องยอดนิยม</CardTitle>
            <Trophy className="h-4 w-4 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">ห้อง {stats.popularRoom}</div>
            <p className="text-xs text-slate-400 mt-1">ถูกใช้งานบ่อยที่สุด</p>
          </CardContent>
        </Card>

        <Card className="shadow-md border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">แผนกดีเด่น</CardTitle>
            <Users className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">{stats.topDept}</div>
            <p className="text-xs text-slate-400 mt-1">จองห้องประชุมเยอะสุด</p>
          </CardContent>
        </Card>
      </div>

      {/* --- Row 2: Charts --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> 
              สถิติการใช้งานรายวัน
            </CardTitle>
            <CardDescription>ปริมาณการจองแยกตามวันจันทร์ - ศุกร์</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis allowDecimals={false} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                  cursor={{fill: '#f1f5f9'}}
                />
                <Bar dataKey="bookings" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-pink-600" /> 
              สัดส่วนตามแผนก (Department)
            </CardTitle>
            <CardDescription>แผนกไหนใช้งานห้องประชุมมากที่สุด</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
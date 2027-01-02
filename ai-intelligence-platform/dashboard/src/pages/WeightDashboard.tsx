import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Scale, TrendingUp, TrendingDown, Plus, Target, LogOut, Trash2 } from 'lucide-react';

interface WeightRecord {
  id: number;
  weight: number;
  date: string;
  notes: string;
}

interface WeightGoal {
  id: number;
  target_weight: number;
  start_weight: number;
  start_date: string;
  target_date: string;
}

export default function WeightDashboard() {
  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [goals, setGoals] = useState<WeightGoal[]>([]);
  const [newWeight, setNewWeight] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newNotes, setNewNotes] = useState('');
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [targetWeight, setTargetWeight] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [user, setUser] = useState<any>(null);

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
    fetchRecords();
    fetchGoals();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/weight/records', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setRecords(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchGoals = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/weight/goals', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setGoals(data);
    } catch (err) {
      console.error(err);
    }
  };

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight) return;
    try {
      await fetch('http://localhost:3001/api/weight/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ weight: parseFloat(newWeight), date: newDate, notes: newNotes })
      });
      setNewWeight('');
      setNewNotes('');
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteRecord = async (id: number) => {
    try {
      await fetch(`http://localhost:3001/api/weight/records/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetWeight || !targetDate || records.length === 0) return;
    try {
      await fetch('http://localhost:3001/api/weight/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({
          target_weight: parseFloat(targetWeight),
          start_weight: records[0]?.weight || 0,
          start_date: new Date().toISOString().split('T')[0],
          target_date: targetDate
        })
      });
      setShowGoalForm(false);
      setTargetWeight('');
      setTargetDate('');
      fetchGoals();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    window.location.href = '/login';
  };

  const chartData = [...records].reverse().map(r => ({
    date: r.date.slice(5),
    weight: r.weight
  }));

  const currentWeight = records[0]?.weight || 0;
  const previousWeight = records[1]?.weight || currentWeight;
  const weightDiff = currentWeight - previousWeight;
  const activeGoal = goals.find(g => g.is_active !== 0);
  const progress = activeGoal && currentWeight > 0 && activeGoal.start_weight > 0
    ? Math.min(100, ((activeGoal.start_weight - currentWeight) / (activeGoal.start_weight - activeGoal.target_weight)) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale className="w-8 h-8 text-emerald-600" />
            <h1 className="text-xl font-bold text-slate-800">OpenWeight</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-600">{user?.email}</span>
            <button onClick={handleLogout} className="flex items-center gap-2 text-slate-600 hover:text-red-600">
              <LogOut className="w-4 h-4" /> ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-500 text-sm">น้ำหนักปัจจุบัน</span>
              <Scale className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-slate-800">{currentWeight || '-'} <span className="text-lg font-normal">กก.</span></p>
            {weightDiff !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${weightDiff > 0 ? 'text-red-500' : 'text-green-500'}`}>
                {weightDiff > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)} กก. จากครั้งก่อน
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-500 text-sm">เป้าหมายน้ำหนัก</span>
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-slate-800">{activeGoal?.target_weight || '-'} <span className="text-lg font-normal">กก.</span></p>
            {activeGoal && (
              <div className="mt-2">
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-slate-500 mt-1">{progress.toFixed(0)}% สำเร็จ</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-500 text-sm">บันทึกทั้งหมด</span>
              <Plus className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-slate-800">{records.length} <span className="text-lg font-normal">ครั้ง</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">เพิ่มบันทึกน้ำหนัก</h2>
            <form onSubmit={addRecord} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">น้ำหนัก (กก.)</label>
                  <input type="number" step="0.1" value={newWeight} onChange={(e) => setNewWeight(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500" placeholder="0.0" required />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">วันที่</label>
                  <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">หมายเหตุ</label>
                <input type="text" value={newNotes} onChange={(e) => setNewNotes(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500" placeholder="ไม่จำเป็น" />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-medium transition-colors">บันทึกน้ำหนัก</button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800">ตั้งเป้าหมาย</h2>
              {!showGoalForm && (
                <button onClick={() => setShowGoalForm(true)} className="text-sm text-emerald-600 hover:text-emerald-700">+ เพิ่มเป้าหมาย</button>
              )}
            </div>
            {showGoalForm ? (
              <form onSubmit={addGoal} className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">น้ำหนักเป้าหมาย (กก.)</label>
                  <input type="number" step="0.1" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="0.0" required />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">วันที่ต้องการบรรลุเป้าหมาย</label>
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors">บันทึกเป้าหมาย</button>
                  <button type="button" onClick={() => setShowGoalForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50">ยกเลิก</button>
                </div>
              </form>
            ) : (
              <p className="text-slate-500 text-sm">{activeGoal ? `เป้าหมายปัจจุบัน: ${activeGoal.target_weight} กก.` : 'ยังไม่มีเป้าหมาย'}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">กราฟแนวโน้มน้ำหนัก</h2>
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip />
                  <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">บันทึกน้ำหนักอย่างน้อย 2 ครั้งเพื่อแสดงกราฟ</div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">ประวัติการบันทึก</h2>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {records.length === 0 ? (
                <p className="text-slate-500 text-center py-8">ยังไม่มีบันทึกน้ำหนัก</p>
              ) : (
                records.map(record => (
                  <div key={record.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-800">{record.weight} กก.</p>
                      <p className="text-xs text-slate-500">{record.date} {record.notes && `· ${record.notes}`}</p>
                    </div>
                    <button onClick={() => deleteRecord(record.id)} className="text-red-500 hover:text-red-600 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
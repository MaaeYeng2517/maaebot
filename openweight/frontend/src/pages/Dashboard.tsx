import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Plus, LogOut, Scale, TrendingUp, Target, Trash2 } from 'lucide-react'

const API_URL = 'http://localhost:3002/api'

interface WeightRecord {
  id: number
  weight: number
  date: string
  notes: string
}

interface Goal {
  id: number
  target_weight: number
  start_weight: number
  start_date: string
  target_date: string
  is_active: number
}

export default function Dashboard() {
  const [records, setRecords] = useState<WeightRecord[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [newWeight, setNewWeight] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [user, setUser] = useState<any>(null)
  const navigate = useNavigate()

  const getToken = () => localStorage.getItem('token')

  const fetchRecords = async () => {
    const res = await fetch(`${API_URL}/weight/records`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    const data = await res.json()
    setRecords(data)
  }

  const fetchGoals = async () => {
    const res = await fetch(`${API_URL}/weight/goals`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    const data = await res.json()
    setGoals(data)
  }

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      navigate('/login')
      return
    }
    setUser(JSON.parse(userData))
    fetchRecords()
    fetchGoals()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const handleAddWeight = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newWeight) return
    await fetch(`${API_URL}/weight/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        weight: parseFloat(newWeight),
        notes: newNotes
      })
    })
    setNewWeight('')
    setNewNotes('')
    setShowAddForm(false)
    fetchRecords()
  }

  const handleDeleteRecord = async (id: number) => {
    await fetch(`${API_URL}/weight/records/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    })
    fetchRecords()
  }

  const chartData = [...records].reverse().map(r => ({
    date: r.date,
    weight: r.weight
  }))

  const latestWeight = records[0]?.weight || 0
  const previousWeight = records[1]?.weight || latestWeight
  const weightDiff = latestWeight - previousWeight
  const activeGoal = goals.find(g => g.is_active)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">OpenWeight</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">สวัสดี, {user?.username}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition"
            >
              <LogOut className="w-5 h-5" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Scale className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-gray-500 text-sm">น้ำหนักล่าสุด</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{latestWeight ? `${latestWeight.toFixed(1)} kg` : '-'}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-gray-500 text-sm">การเปลี่ยนแปลง</span>
            </div>
            <p className={`text-3xl font-bold ${weightDiff > 0 ? 'text-red-500' : weightDiff < 0 ? 'text-green-500' : 'text-gray-800'}`}>
              {records.length > 1 ? `${weightDiff > 0 ? '+' : ''}${weightDiff.toFixed(1)} kg` : '-'}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-gray-500 text-sm">เป้าหมาย</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{activeGoal ? `${activeGoal.target_weight.toFixed(1)} kg` : '-'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">แนวโน้มน้ำหนัก</h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                <Plus className="w-5 h-5" />
                บันทึกน้ำหนัก
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={handleAddWeight} className="mb-6 p-4 bg-gray-50 rounded-lg border">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">น้ำหนัก (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newWeight}
                      onChange={(e) => setNewWeight(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="เช่น 70.5"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">หมายเหตุ</label>
                    <input
                      type="text"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="ไม่จำเป็น"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">บันทึก</button>
                  <button type="button" onClick={() => setShowAddForm(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition">ยกเลิก</button>
                </div>
              </form>
            )}

            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', strokeWidth: 2 }} name="น้ำหนัก (kg)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">ยังไม่มีข้อมูลน้ำหนัก เริ่มบันทึกแรกของคุณเลย!</div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">ประวัติการบันทึก</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {records.length === 0 ? (
                <p className="text-gray-500 text-center py-8">ยังไม่มีประวัติ</p>
              ) : (
                records.map(record => (
                  <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                    <div>
                      <p className="font-semibold text-gray-800">{record.weight.toFixed(1)} kg</p>
                      <p className="text-xs text-gray-500">{record.date}{record.notes ? ` · ${record.notes}` : ''}</p>
                    </div>
                    <button onClick={() => handleDeleteRecord(record.id)} className="text-gray-400 hover:text-red-500 transition">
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
  )
}
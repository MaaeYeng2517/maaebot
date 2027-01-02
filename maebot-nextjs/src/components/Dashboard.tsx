'use client'

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const trafficData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  requests: Math.floor(Math.random() * 2000 + 500),
}))

const queueData = [
  { name: 'Waiting', value: 127, color: '#f59e0b' },
  { name: 'Processing', value: 45, color: '#00d4ff' },
  { name: 'Completed', value: 1245, color: '#10b981' },
  { name: 'Failed', value: 3, color: '#ef4444' },
]

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-1">คำขอวันนี้</p>
          <p className="text-3xl font-bold text-cyan-400">24,891</p>
          <p className="text-xs text-green-400 mt-1">↑ +12.5% จากเมื่อวาน</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-1">Token ที่ใช้</p>
          <p className="text-3xl font-bold text-purple-400">1.2M</p>
          <p className="text-xs text-yellow-400 mt-1">ใช้ไป 45% ของโควต้า</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-1">Response Time เฉลี่ย</p>
          <p className="text-3xl font-bold text-green-400">1.2s</p>
          <p className="text-xs text-slate-400 mt-1">P95: 2.8s</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-1">Cache Hit Rate</p>
          <p className="text-3xl font-bold text-pink-400">42.3%</p>
          <p className="text-xs text-slate-400 mt-1">ประหยัด ~$124 วันนี้</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">ทราฟฟิก 24 ชั่วโมงล่าสุด</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trafficData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
              <Line type="monotone" dataKey="requests" stroke="#00d4ff" fill="rgba(0,212,255,0.1)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Queue Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={queueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
              <Bar dataKey="value" fill="#00d4ff" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

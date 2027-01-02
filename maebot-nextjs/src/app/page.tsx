'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import Dashboard from '@/components/Dashboard'
import ChatPage from '@/components/ChatPage'
import GraphPage from '@/components/GraphPage'
import KnowledgePage from '@/components/KnowledgePage'
import AdminPage from '@/components/AdminPage'
import MonitorPage from '@/components/MonitorPage'

const PASSWORD = 'admin@maebot2027'

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [currentPage, setCurrentPage] = useState('dashboard')

  useEffect(() => {
    const auth = localStorage.getItem('maebotAuth')
    if (auth === 'authenticated') setAuthenticated(true)
  }, [])

  const handleLogin = () => {
    if (password === PASSWORD) {
      localStorage.setItem('maebotAuth', 'authenticated')
      setAuthenticated(true)
      setError(false)
    } else {
      setError(true)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('maebotAuth')
    setAuthenticated(false)
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass rounded-3xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-5xl mx-auto mb-4">🤖</div>
            <h1 className="text-3xl font-bold gradient-text mb-2">MaeBot Enterprise</h1>
            <p className="text-slate-400">ป้อนรหัสผ่านเพื่อเข้าสู่ระบบ</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">รหัสผ่าน Admin</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="กรอกรหัสผ่าน..."
                className={`w-full px-4 py-3 bg-slate-800/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors text-lg ${error ? 'border-red-500 animate-shake' : 'border-slate-600'}`}
              />
            </div>
            {error && <p className="text-red-400 text-sm">รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่</p>}
            <button onClick={handleLogin} className="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl font-semibold text-white hover:opacity-90 transition-opacity">เข้าสู่ระบบ</button>
          </div>
          <p className="text-xs text-slate-600 text-center mt-6">รหัสผ่านเริ่มต้น: admin@maebot2027</p>
        </div>
      </div>
    )
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />
      case 'chat': return <ChatPage />
      case 'graph': return <GraphPage />
      case 'knowledge': return <KnowledgePage />
      case 'admin': return <AdminPage />
      case 'monitor': return <MonitorPage />
      default: return <Dashboard />
    }
  }

  const pageTitles: Record<string, { title: string; desc: string }> = {
    dashboard: { title: 'แดชบอร์ด', desc: 'ภาพรวมสถานะระบบทั้งหมด' },
    chat: { title: 'แชท AI', desc: 'สนทนากับฐานความรู้แบบ Streaming' },
    graph: { title: 'Knowledge Graph', desc: 'แสดงภาพความรู้แบบ 3D อินเทอร์แอคทีว์' },
    knowledge: { title: 'จัดการความรู้', desc: 'อัปโหลดและจัดการเอกสารในระบบ' },
    admin: { title: 'Admin Control Plane', desc: 'ควบคุมและกำหนดค่าระบบทั้งหมด' },
    monitor: { title: 'Monitoring', desc: 'ดูสถานะระบบและ Log แบบเรียลไทม์' },
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />
      <main className="flex-1 overflow-auto">
        <header className="glass border-b border-slate-700/50 sticky top-0 z-40 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{pageTitles[currentPage].title}</h2>
              <p className="text-sm text-slate-400">{pageTitles[currentPage].desc}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2 text-sm text-green-400">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                ระบบพร้อมใช้งาน
              </span>
              <span className="text-sm text-slate-400">ผู้ใช้งาน: <strong className="text-cyan-400">1,247</strong></span>
            </div>
          </div>
        </header>
        <div className="p-6">{renderPage()}</div>
      </main>
    </div>
  )
}

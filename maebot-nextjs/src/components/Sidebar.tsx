interface SidebarProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  onLogout: () => void
}

export default function Sidebar({ currentPage, setCurrentPage, onLogout }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'แดชบอร์ด', icon: '📊' },
    { id: 'chat', label: 'แชท AI', icon: '💬' },
    { id: 'graph', label: 'Knowledge Graph', icon: '🔮' },
    { id: 'knowledge', label: 'จัดการความรู้', icon: '📚' },
    { id: 'admin', label: 'Admin Control Plane', icon: '⚙️' },
    { id: 'monitor', label: 'Monitoring', icon: '📈' },
  ]

  return (
    <aside className="w-64 glass border-r border-slate-700/50 flex-shrink-0 flex flex-col">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-xl">🤖</div>
          <div>
            <h1 className="text-lg font-bold gradient-text">MaeBot</h1>
            <p className="text-xs text-slate-400">Enterprise v2.0</p>
          </div>
        </div>
      </div>
      <nav className="p-4 space-y-1 flex-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`sidebar-link flex items-center gap-3 px-4 py-3 rounded-lg text-sm w-full text-left transition-all ${currentPage === item.id ? 'active' : 'text-slate-400 hover:text-white'}`}
          >
            <span>{item.icon}</span> {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700/50">
        <button onClick={onLogout} className="w-full px-4 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm hover:bg-red-500/30 transition-colors flex items-center gap-2">
          <span>🚪</span> ออกจากระบบ
        </button>
      </div>
    </aside>
  )
}

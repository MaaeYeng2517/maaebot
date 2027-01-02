import type { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Settings, Server, LogOut, Bot } from 'lucide-react';
import { setControlPlaneToken } from '../services/api';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    setControlPlaneToken('');
    navigate('/servers');
  };

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/servers', icon: Server, label: 'Servers' },
    { path: '/ai-platform', icon: Bot, label: 'AI Platform' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="control-shell">
      <aside className="control-sidebar">
        <div className="control-brand">
          <span className="control-brand-mark"><Bot size={19} /></span>
          <div><h1>MaaeBot</h1><p>Control Center</p></div>
        </div>
        <nav className="control-nav">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`control-nav-item ${
                location.pathname === item.path
                  ? 'is-active'
                  : ''
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
          <div className="control-nav-footer">
            <button
              onClick={handleLogout}
              className="control-nav-item control-logout"
            >
              <LogOut className="w-5 h-5" />
              Clear control token
            </button>
          </div>
        </nav>
      </aside>
      <main className="control-main">
        {children}
      </main>
    </div>
  );
}

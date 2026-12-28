import { useState, useEffect } from 'react';
import { Home, Search, Settings, Activity, MessageCircle, Info } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import SearchPage from './pages/SearchPage';
import TasksPage from './pages/TasksPage';
import StatusPage from './pages/StatusPage';
import ChatPage from './pages/ChatPage';
import AboutPage from './pages/AboutPage';
import { apiService } from './services/api';
import type { SystemStatus } from './services/api';

type Tab = 'home' | 'search' | 'tasks' | 'chat' | 'status' | 'about';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchStatus = async () => {
    try {
      const status = await apiService.getStatus();
      setSystemStatus(status);
    } catch (error) {
      console.error('Failed to fetch status:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'home' as Tab, label: 'หน้าแรก', icon: Home },
    { id: 'search' as Tab, label: 'ค้นหาข้อมูล', icon: Search },
    { id: 'tasks' as Tab, label: 'งานอัตโนมัติ', icon: Settings },
    { id: 'chat' as Tab, label: 'แชท AI', icon: MessageCircle },
    { id: 'status' as Tab, label: 'สถานะระบบ', icon: Activity },
    { id: 'about' as Tab, label: 'เกี่ยวกับ', icon: Info },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Dashboard />;
      case 'search':
        return <SearchPage />;
      case 'tasks':
        return <TasksPage />;
      case 'chat':
        return <ChatPage />;
      case 'status':
        return <StatusPage systemStatus={systemStatus} loading={loading} />;
      case 'about':
        return <AboutPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MaaeBot</h1>
                <p className="text-sm text-gray-500">ระบบอัตโนมัติอัจฉริยะ v1.0.0</p>
              </div>
            </div>
            {systemStatus && (
              <div className="flex items-center gap-2 text-sm">
                <span className={`w-2 h-2 rounded-full ${systemStatus.status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></span>
                <span className="text-gray-600">ระบบกำลังทำงาน</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {renderContent()}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
          <p>MaaeBot ระบบอัตโนมัติอัจฉริยะ © 2024</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
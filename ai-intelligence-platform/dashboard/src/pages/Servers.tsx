import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getServerAStatus, getServerBStatus } from '../services/api';
import { ServerStatus } from '../types';
import { Play, Stop, RefreshCw } from 'lucide-react';

export default function Servers() {
  const [serverBStatus, setServerBStatus] = useState<ServerStatus | null>(null);
  const [serverAStatus, setServerAStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    setLoading(true);
    const [bStatus, aStatus] = await Promise.all([getServerBStatus(), getServerAStatus()]);
    setServerBStatus({
      name: 'Server B - Intelligence Platform',
      status: bStatus.status as 'online' | 'offline',
      port: 8000,
      uptime: '2h 34m',
      version: '1.0.0',
    });
    setServerAStatus({
      name: 'Server A - Agent Platform',
      status: aStatus.status as 'online' | 'offline',
      port: 8001,
      uptime: '2h 30m',
      version: '1.0.0',
    });
    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    if (status === 'online') return 'bg-green-100 text-green-800';
    if (status === 'warning') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Server Management</h1>
            <p className="text-slate-500 mt-1">Monitor and control platform servers</p>
          </div>
          <button
            onClick={fetchStatus}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        <div className="space-y-6">
          {[serverBStatus, serverAStatus].filter(Boolean).map((server, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-800">{server?.name}</h3>
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(server?.status || 'offline')}`}>
                    {server?.status?.toUpperCase()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200">
                    <Play className="w-5 h-5" />
                  </button>
                  <button className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200">
                    <Stop className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Port</p>
                  <p className="font-medium text-slate-800">{server?.port}</p>
                </div>
                <div>
                  <p className="text-slate-500">Version</p>
                  <p className="font-medium text-slate-800">{server?.version}</p>
                </div>
                <div>
                  <p className="text-slate-500">Uptime</p>
                  <p className="font-medium text-slate-800">{server?.uptime}</p>
                </div>
                <div>
                  <p className="text-slate-500">API Docs</p>
                  <a href={`http://localhost:${server?.port}/docs`} target="_blank" className="font-medium text-purple-600 hover:underline">
                    Open Swagger
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
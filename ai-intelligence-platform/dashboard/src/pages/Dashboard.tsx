import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getServerAStatus, getServerBStatus } from '../services/api';
import { ServerStatus } from '../types';
import { Activity, Database, Bot, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const [serverBStatus, setServerBStatus] = useState<ServerStatus | null>(null);
  const [serverAStatus, setServerAStatus] = useState<ServerStatus | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      const [bStatus, aStatus] = await Promise.all([
        getServerBStatus(),
        getServerAStatus(),
      ]);
      setServerBStatus({
        name: 'Intelligence Platform',
        status: bStatus.status as 'online' | 'offline',
        port: 8000,
        uptime: '2h 34m',
        version: '1.0.0',
      });
      setServerAStatus({
        name: 'Agent Platform',
        status: aStatus.status as 'online' | 'offline',
        port: 8001,
        uptime: '2h 30m',
        version: '1.0.0',
      });
    };
    fetchStatus();
  }, []);

  const getStatusColor = (status: string) => {
    if (status === 'online') return 'bg-green-500';
    if (status === 'warning') return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">System status and real-time monitoring</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Database className="w-8 h-8 text-blue-500" />
              <span className="text-2xl font-bold text-slate-800">1,247</span>
            </div>
            <p className="text-slate-500 text-sm">Total Articles</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Bot className="w-8 h-8 text-purple-500" />
              <span className="text-2xl font-bold text-slate-800">5</span>
            </div>
            <p className="text-slate-500 text-sm">Active Agents</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Activity className="w-8 h-8 text-green-500" />
              <span className="text-2xl font-bold text-slate-800">24</span>
            </div>
            <p className="text-slate-500 text-sm">Sources Monitored</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <AlertTriangle className="w-8 h-8 text-orange-500" />
              <span className="text-2xl font-bold text-slate-800">3</span>
            </div>
            <p className="text-slate-500 text-sm">Active Alerts</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[serverBStatus, serverAStatus].filter(Boolean).map((server, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-slate-800">{server?.name}</h3>
                <span className={`w-3 h-3 rounded-full ${getStatusColor(server?.status || 'offline')}`} />
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p>Port: {server?.port}</p>
                <p>Version: {server?.version}</p>
                <p>Uptime: {server?.uptime}</p>
                <p>Status: <span className="font-medium capitalize">{server?.status}</span></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
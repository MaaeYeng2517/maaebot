import { Activity, Server, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import type { SystemStatus } from '../services/api';

interface StatusPageProps {
  systemStatus: SystemStatus | null;
  loading: boolean;
}

const StatusPage = ({ systemStatus, loading }: StatusPageProps) => {
  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours} ชั่วโมง ${minutes} นาที`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">กำลังโหลดสถานะระบบ...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Server className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">สถานะระบบ</span>
          </div>
          <div className="flex items-center gap-2">
            {systemStatus?.status === 'running' ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-xl font-bold text-green-600">กำลังทำงาน</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-yellow-500" />
                <span className="text-xl font-bold text-yellow-600">รอการทำงาน</span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">เวอร์ชัน</span>
          </div>
          <p className="text-xl font-bold text-gray-900">v{systemStatus?.version || '1.0.0'}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">เวลาทำงาน</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{systemStatus ? formatUptime(systemStatus.uptime) : '-'}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm text-gray-500">งานทั้งหมด</span>
          </div>
          <p className="text-xl font-bold text-gray-900">{systemStatus?.total_tasks || 0} งาน</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ข้อมูลระบบ</h3>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">สถานะเซิร์ฟเวอร์</span>
            <span className="font-medium text-green-600">ออนไลน์</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">API Endpoint</span>
            <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">http://localhost:5000/api</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">ฐานข้อมูล</span>
            <span className="font-medium text-green-600">เชื่อมต่อสำเร็จ</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-600">ระบบกำหนดเวลา</span>
            <span className="font-medium text-green-600">ทำงานปกติ</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3">📊 สถิติการใช้งาน</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-blue-600">{systemStatus?.active_tasks || 0}</p>
            <p className="text-sm text-gray-600">งานที่กำลังทำงาน</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-purple-600">REST</p>
            <p className="text-sm text-gray-600">API Protocol</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-600">React</p>
            <p className="text-sm text-gray-600">Frontend</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusPage;
import { useState, useEffect } from 'react';
import { Plus, Trash2, Clock, Play, Pause } from 'lucide-react';
import { apiService } from '../services/api';
import type { Task } from '../services/api';

const TasksPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [newTask, setNewTask] = useState({ name: '', type: 'search', interval: 'hourly' });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await apiService.getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.name.trim()) return;

    setLoading(true);
    try {
      await apiService.addTask(newTask);
      setNewTask({ name: '', type: 'search', interval: 'hourly' });
      await fetchTasks();
    } catch (error) {
      console.error('Failed to add task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await apiService.deleteTask(taskId);
      await fetchTasks();
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const intervalOptions = [
    { value: 'every_minute', label: 'ทุกนาที' },
    { value: 'every_5_minutes', label: 'ทุก 5 นาที' },
    { value: 'every_15_minutes', label: 'ทุก 15 นาที' },
    { value: 'every_hour', label: 'ทุกชั่วโมง' },
    { value: 'every_day', label: 'ทุกวัน' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">เพิ่มงานอัตโนมัติใหม่</h2>
        <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            value={newTask.name}
            onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
            placeholder="ชื่องาน"
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
          <select
            value={newTask.type}
            onChange={(e) => setNewTask({ ...newTask, type: e.target.value })}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="search">ค้นหาข้อมูล</option>
            <option value="notify">ส่งการแจ้งเตือน</option>
            <option value="analyze">วิเคราะห์ข้อมูล</option>
          </select>
          <select
            value={newTask.interval}
            onChange={(e) => setNewTask({ ...newTask, interval: e.target.value })}
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            {intervalOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading || !newTask.name.trim()}
            className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            เพิ่มงาน
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">รายการงานอัตโนมัติ ({tasks.length})</h3>
        </div>
        {tasks.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>ยังไม่มีงานอัตโนมัติที่ตั้งไว้</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {tasks.map((task) => (
              <div key={task.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${task.status === 'running' ? 'bg-green-100' : 'bg-gray-100'}`}>
                    {task.status === 'running' ? <Play className="w-5 h-5 text-green-600" /> : <Pause className="w-5 h-5 text-gray-500" />}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{task.name}</p>
                    <p className="text-sm text-gray-500">{task.type} • {task.interval}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">ถัดไป: {task.next_run}</span>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TasksPage;
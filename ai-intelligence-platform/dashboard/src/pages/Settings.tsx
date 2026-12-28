import { useState } from 'react';
import Layout from '../components/Layout';
import { Save } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState({
    serverBUrl: 'http://localhost:8000',
    serverAUrl: 'http://localhost:8001',
    telegramBotToken: '',
    openaiApiKey: '',
    refreshInterval: 30,
    notificationsEnabled: true,
  });

  const handleSave = () => {
    localStorage.setItem('dashboardSettings', JSON.stringify(settings));
    alert('Settings saved!');
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Settings</h1>
          <p className="text-slate-500 mt-1">Configure platform and dashboard settings</p>
        </div>
        <div className="bg-white rounded-xl p-8 shadow-sm space-y-6 max-w-2xl">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-800">Server Configuration</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Server B URL (Intelligence Platform)</label>
              <input
                type="text"
                value={settings.serverBUrl}
                onChange={(e) => setSettings({ ...settings, serverBUrl: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Server A URL (Agent Platform)</label>
              <input
                type="text"
                value={settings.serverAUrl}
                onChange={(e) => setSettings({ ...settings, serverAUrl: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">API Keys</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Telegram Bot Token</label>
              <input
                type="password"
                value={settings.telegramBotToken}
                onChange={(e) => setSettings({ ...settings, telegramBotToken: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter bot token"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">OpenAI API Key</label>
              <input
                type="password"
                value={settings.openaiApiKey}
                onChange={(e) => setSettings({ ...settings, openaiApiKey: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter API key"
              />
            </div>
          </div>
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Dashboard</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Refresh Interval (seconds)</label>
              <input
                type="number"
                value={settings.refreshInterval}
                onChange={(e) => setSettings({ ...settings, refreshInterval: parseInt(e.target.value) })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => setSettings({ ...settings, notificationsEnabled: e.target.checked })}
                className="w-5 h-5 text-purple-600 rounded"
              />
              <label className="text-sm font-medium text-slate-700">Enable Notifications</label>
            </div>
          </div>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
          >
            <Save className="w-5 h-5" />
            Save Settings
          </button>
        </div>
      </div>
    </Layout>
  );
}
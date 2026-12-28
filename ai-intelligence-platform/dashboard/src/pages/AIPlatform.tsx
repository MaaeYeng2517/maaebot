import { useState } from 'react';
import Layout from '../components/Layout';
import { Bot, Brain, Search, TrendingUp, MessageSquare, Settings } from 'lucide-react';

const agents = [
  { id: 1, name: 'Master Agent', status: 'active', icon: Bot, description: 'Orchestrates all agent workflows' },
  { id: 2, name: 'News Research Agent', status: 'active', icon: Search, description: 'Finds and analyzes news articles' },
  { id: 3, name: 'Economy Agent', status: 'active', icon: TrendingUp, description: 'Monitors economic indicators' },
  { id: 4, name: 'Technology Agent', status: 'active', icon: Brain, description: 'Tracks AI and tech developments' },
  { id: 5, name: 'Analysis Agent', status: 'idle', icon: MessageSquare, description: 'Generates reports and insights' },
];

export default function AIPlatform() {
  const [agentList] = useState(agents);

  const getStatusColor = (status: string) => {
    if (status === 'active') return 'bg-green-500';
    return 'bg-slate-400';
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">AI Platform</h1>
          <p className="text-slate-500 mt-1">Manage and monitor AI agents</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agentList.map((agent) => (
            <div key={agent.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <agent.icon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{agent.name}</h3>
                    <span className="text-xs text-slate-500">{agent.status}</span>
                  </div>
                </div>
                <span className={`w-3 h-3 rounded-full ${getStatusColor(agent.status)}`} />
              </div>
              <p className="text-sm text-slate-600 mb-4">{agent.description}</p>
              <div className="flex gap-2">
                <button className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-slate-200">
                  View Logs
                </button>
                <button className="p-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
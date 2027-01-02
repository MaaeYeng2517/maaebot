'use client'

import { useState, useEffect } from 'react'

const systemLogs = [
  { time: '06:42:12', level: 'info', message: 'Worker #8 started processing job #12847' },
  { time: '06:42:11', level: 'cache', message: 'Semantic cache hit (similarity: 0.92)' },
  { time: '06:42:08', level: 'warn', message: 'Rate limit approaching for OpenAI endpoint' },
  { time: '06:42:05', level: 'info', message: 'New user connected: user_48291' },
]

export default function MonitorPage() {
  const [logs] = useState(systemLogs)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-2">Queue Length</p>
          <p className="text-2xl font-bold text-cyan-400">127</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-2">Active Workers</p>
          <p className="text-2xl font-bold text-green-400">8 / 20</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-sm text-slate-400 mb-2">Redis Cache</p>
          <p className="text-2xl font-bold text-purple-400">78% Used</p>
        </div>
      </div>
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">System Logs</h3>
        <div className="bg-slate-900 rounded-lg p-4 h-64 overflow-y-auto font-mono text-xs space-y-1">
          {logs.map((log, i) => (
            <p key={i} className={`${log.level === 'info' ? 'text-green-400' : log.level === 'cache' ? 'text-cyan-400' : 'text-yellow-400'}`}>
              [{log.time}] {log.message}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}

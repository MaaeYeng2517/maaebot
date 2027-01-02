export default function AdminPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Prompt Registry</h3>
        <textarea className="w-full h-40 bg-slate-800/50 border border-slate-600 rounded-lg p-3 text-sm text-white" placeholder="System Prompt ปัจจุบัน..."></textarea>
        <button className="mt-3 px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg text-sm hover:bg-cyan-500/30 transition-colors">บันทึก & Deploy</button>
      </div>
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Token Quota</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm">Quota รายเดือน</span>
            <span className="text-cyan-400 font-medium">10M Token</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3">
            <div className="bg-gradient-to-r from-cyan-500 to-purple-600 h-3 rounded-full" style={{ width: '45%' }}></div>
          </div>
          <p className="text-xs text-slate-400">ใช้ไป 4.5M Token คงเหลือ 5.5M</p>
        </div>
      </div>
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Guardrails</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm cursor-pointer"><input type="checkbox" defaultChecked className="w-4 h-4 rounded" /> ป้องกัน Prompt Injection</label>
          <label className="flex items-center gap-3 text-sm cursor-pointer"><input type="checkbox" defaultChecked className="w-4 h-4 rounded" /> ตรวจจับ Hallucination</label>
          <label className="flex items-center gap-3 text-sm cursor-pointer"><input type="checkbox" className="w-4 h-4 rounded" /> Content Safety Filter</label>
        </div>
      </div>
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">LLM Routing</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"><span className="text-sm">OpenAI GPT-4o</span><span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">Primary</span></div>
          <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"><span className="text-sm">Anthropic Claude 3</span><span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded">Fallback</span></div>
        </div>
      </div>
    </div>
  )
}

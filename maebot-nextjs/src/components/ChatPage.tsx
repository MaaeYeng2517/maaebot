'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'assistant', content: 'สวัสดีครับ ยินดีต้อนรับสู่ MaeBot Enterprise! ผมพร้อมช่วยตอบคำถามจากฐานความรู้ทั้งหมดของคุณ คุณสามารถถามอะไรก็ได้ครับ' }
  ])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || streaming) return
    const userMsg: Message = { id: Date.now(), role: 'user', content: input.trim() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setStreaming(true)

    const responses = [
      'จากข้อมูลในฐานความรู้ของคุณ พบว่า ',
      'ระบบ RAG ได้ค้นหาข้อมูลที่เกี่ยวข้อง 5 ฉบับ คำตอบคือ ',
      'สวัสดีครับ จากการประมวลผลข้อมูลในระบบ '
    ]
    const fullResponse = responses[Math.floor(Math.random() * responses.length)] + 'ข้อมูลที่คุณถามมีอยู่ในเอกสาร Enterprise-Architecture.pdf หน้าที่ 15 ครับ คุณสามารถดูรายละเอียดเพิ่มเติมได้จากหน้า Knowledge Graph'
    
    const assistantId = Date.now() + 1
    setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }])
    
    for (let i = 0; i < fullResponse.length; i++) {
      await new Promise((r) => setTimeout(r, 30))
      setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: fullResponse.slice(0, i + 1) } : m))
    }
    setStreaming(false)
  }

  return (
    <div className="glass rounded-xl h-[600px] flex flex-col">
      <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">🤖</div>
          <div>
            <h3 className="font-semibold">MaeBot AI Assistant</h3>
            <p className="text-xs text-slate-400">Connected • Streaming Mode</p>
          </div>
        </div>
        <select className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1 text-sm">
          <option>gpt-4o</option>
          <option>claude-3-opus</option>
          <option>gemini-pro</option>
        </select>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-sm flex-shrink-0">🤖</div>}
            <div className={`glass rounded-xl p-4 max-w-2xl ${msg.role === 'user' ? 'bg-cyan-500/10' : ''}`}>
              <p className="text-sm">{msg.content || <span className="animate-pulse">กำลังประมวลผล...</span>}</p>
            </div>
            {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-sm flex-shrink-0">👤</div>}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="พิมพ์คำถามของคุณ..."
            className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <button onClick={handleSend} disabled={streaming} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50">ส่ง</button>
        </div>
      </div>
    </div>
  )
}

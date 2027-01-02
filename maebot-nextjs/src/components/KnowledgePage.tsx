'use client'

import { useState } from 'react'

interface Document {
  id: number
  name: string
  size: string
  status: string
  date: string
}

export default function KnowledgePage() {
  const [documents] = useState<Document[]>([
    { id: 1, name: 'Enterprise-Architecture.pdf', size: '1.2MB', status: 'Indexed', date: '2 นาทีที่แล้ว' },
    { id: 2, name: 'Requirements.docx', size: '856KB', status: 'Processing', date: '1 ชั่วโมงที่แล้ว' },
  ])

  return (
    <div className="space-y-6">
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">อัปโหลดเอกสาร</h3>
        <div className="border-2 border-dashed border-slate-600 rounded-xl p-12 text-center hover:border-cyan-400 transition-colors cursor-pointer">
          <div className="text-5xl mb-4">📁</div>
          <p className="text-lg font-medium mb-2">ลากวางไฟล์ที่นี่ หรือคลิกเพื่อเลือก</p>
          <p className="text-sm text-slate-400">รองรับ PDF, DOCX, TXT, Markdown • ขนาดสูงสุด 100MB</p>
        </div>
      </div>
      <div className="glass rounded-xl p-6">
        <h4 className="font-medium mb-3">เอกสารล่าสุด</h4>
        <div className="space-y-2">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-xl">📄</span>
                <div>
                  <p className="text-sm font-medium">{doc.name}</p>
                  <p className="text-xs text-slate-400">อัปโหลดเมื่อ {doc.date} • {doc.size}</p>
                </div>
              </div>
              <span className={`px-2 py-1 text-xs rounded ${doc.status === 'Indexed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{doc.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

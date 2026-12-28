import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

interface Message {
  id: number;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

const ChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: 'bot',
      content: 'สวัสดีครับ! ผมคือ MaaeBot AI ผมสามารถช่วยคุณค้นหาข้อมูล ตอบคำถาม และจัดการงานอัตโนมัติได้ครับ มีอะไรที่ผมสามารถช่วยเหลือคุณไหมครับ?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickQuestions = [
    'คุณสามารถทำอะไรได้บ้าง?',
    'ช่วยค้นหาข่าวเทคโนโลยีล่าสุด',
    'ตั้งค่างานแจ้งเตือนรายวัน',
    'สถานะระบบปัจจุบันเป็นอย่างไร?',
  ];

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const botResponses: { [key: string]: string } = {
        'คุณสามารถทำอะไรได้บ้าง?': 'ผมสามารถช่วยคุณได้หลายอย่างครับ เช่น:\n\n🔍 ค้นหาข้อมูลจากเว็บและแหล่งข้อมูลต่างๆ\n🤖 ตอบคำถามและให้ข้อมูลที่เป็นประโยชน์\n⏰ ตั้งค่างานอัตโนมัติและการแจ้งเตือน\n📊 วิเคราะห์ข้อมูลและสรุปผลการค้นหา\n\nคุณสามารถลองถามผมเกี่ยวกับสิ่งที่คุณต้องการได้เลยครับ!',
        'ช่วยค้นหาข่าวเทคโนโลยีล่าสุด': 'ได้เลยครับ! ผมกำลังค้นหาข้อมูลข่าวเทคโนโลยีล่าสุดให้คุณ...\n\n📱 ข่าวล่าสุด:\n1. เทคโนโลยี AI รุ่นใหม่กำลังพัฒนาอย่างรวดเร็ว\n2. อุปกรณ์สมาร์ทโฟนรุ่นใหม่มีประสิทธิภาพมากขึ้น\n3. ระบบอัตโนมัติได้รับความนิยมมากขึ้นในปีนี้\n\nคุณสามารถดูรายละเอียดเพิ่มเติมได้ที่แท็บ "ค้นหาข้อมูล" ครับ',
        'ตั้งค่างานแจ้งเตือนรายวัน': 'ได้เลยครับ! คุณสามารถตั้งค่างานแจ้งเตือนรายวันได้ที่แท็บ "งานอัตโนมัติ" ครับ โดยสามารถเลือกประเภทงานและช่วงเวลาที่ต้องการให้ระบบทำงานอัตโนมัติได้ตามต้องการครับ',
        'สถานะระบบปัจจุบันเป็นอย่างไร?': 'ระบบ MaaeBot กำลังทำงานอย่างสมบูรณ์ครับ! ✅\n\n📊 สถานะปัจจุบัน:\n- ระบบทำงานปกติ: ✅\n- การเชื่อมต่อ API: พร้อมใช้งาน\n- จำนวนงานที่กำลังทำงาน: 0\n- เวลาทำงานต่อเนื่อง: กำลังนับเวลา\n\nคุณสามารถดูรายละเอียดเพิ่มเติมได้ที่แท็บ "สถานะระบบ" ครับ',
      };

      const response = botResponses[input.trim()] || 'ขอบคุณสำหรับข้อความของคุณครับ! ผมได้รับข้อความแล้วและกำลังประมวลผลคำตอบให้คุณ หากคุณมีคำถามเพิ่มเติมหรือต้องการความช่วยเหลือในเรื่องอื่นๆ สามารถบอกผมได้เลยครับ';

      const botMessage: Message = {
        id: Date.now() + 1,
        type: 'bot',
        content: response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
      setLoading(false);
    }, 1500);
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-220px)]">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-600" />
          แชทกับ MaaeBot AI
        </h2>
        <p className="text-gray-600 mt-1">สอบถามหรือสั่งงานให้ระบบทำงานผ่านการแชทได้เลยครับ</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.type === 'user' ? 'bg-blue-500' : 'bg-gradient-to-br from-purple-500 to-purple-600'
              }`}>
                {message.type === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
              </div>
              <div className={`max-w-[70%] ${message.type === 'user' ? 'text-right' : ''}`}>
                <div className={`rounded-2xl px-4 py-3 ${
                  message.type === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'
                }`}>
                  <p className="whitespace-pre-line">{message.content}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {message.timestamp.toLocaleTimeString('th-TH')}
                </p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-gray-600">กำลังประมวลผล...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {messages.length === 1 && (
          <div className="px-4 pb-4 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-3">คำถามที่พบบ่อย:</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickQuestion(question)}
                  className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm hover:bg-blue-100 transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-4 border-t border-gray-200">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="พิมพ์ข้อความของคุณที่นี่..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
              ส่ง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
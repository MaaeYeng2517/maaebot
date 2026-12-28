import { Info, Code, Server, Brain, Zap, Github, Heart, Layers, Database, Globe } from 'lucide-react';

const AboutPage = () => {
  const systemInfo = [
    { label: 'ชื่อระบบ', value: 'MaaeBot' },
    { label: 'เวอร์ชัน', value: 'v1.0.0' },
    { label: 'ประเภทระบบ', value: 'ระบบอัตโนมัติอัจฉริยะ' },
    { label: 'สถานะ', value: 'กำลังทำงาน' },
  ];

  const architecture = [
    {
      icon: Layers,
      title: 'Frontend Layer',
      description: 'React + TypeScript + Vite + Tailwind CSS',
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Server,
      title: 'Backend Layer',
      description: 'Python + Flask + RESTful API',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: Brain,
      title: 'AI Layer',
      description: 'ระบบประมวลผลและวิเคราะห์ข้อมูลอัจฉริยะ',
      color: 'from-green-500 to-green-600',
    },
  ];

  const features = [
    { icon: Zap, title: 'ค้นหาข้อมูลอัจฉริยะ', desc: 'รองรับการค้นหาจากหลายแหล่งข้อมูล' },
    { icon: Brain, title: 'วิเคราะห์ผลอัตโนมัติ', desc: 'ประมวลผลและสรุปผลการค้นหา' },
    { icon: Server, title: 'จัดการงานตามเวลา', desc: 'ตั้งค่างานอัตโนมัติและการแจ้งเตือน' },
    { icon: Globe, title: 'รองรับหลายภาษา', desc: 'ภาษาไทยและอังกฤษ' },
    { icon: Database, title: 'API แยกอิสระ', desc: 'เชื่อมต่อกับแอปพลิเคชันอื่นได้' },
    { icon: Code, title: 'โอเพ่นซอร์ส', desc: 'พัฒนาด้วยความโปร่งใส' },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Info className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">เกี่ยวกับ MaaeBot</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          ระบบอัตโนมัติอัจฉริยะที่ออกแบบมาเพื่อช่วยให้การทำงานของคุณง่ายและมีประสิทธิภาพมากขึ้น
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {systemInfo.map((item, index) => (
          <div key={index} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">{item.label}</p>
            <p className="font-bold text-gray-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Layers className="w-6 h-6 text-blue-600" />
          สถาปัตยกรรมระบบ
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {architecture.map((layer, index) => {
            const Icon = layer.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-5 border border-gray-200">
                <div className={`w-12 h-12 bg-gradient-to-br ${layer.color} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">{layer.title}</h4>
                <p className="text-sm text-gray-600">{layer.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">ความสามารถหลักของระบบ</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900">{feature.title}</h4>
                </div>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Heart className="w-7 h-7 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">พัฒนาด้วยความตั้งใจ</h3>
            <p className="text-gray-700">
              MaaeBot เป็นระบบที่พัฒนาขึ้นเพื่อเป็นเครื่องมือช่วยเหลือคนไทยในการทำงานและค้นหาข้อมูลได้อย่างมีประสิทธิภาพ
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Github className="w-6 h-6" />
          <h3 className="text-xl font-bold">โอเพ่นซอร์ส</h3>
        </div>
        <p className="text-gray-300 mb-4">
          ระบบนี้พัฒนาด้วยหลักการโอเพ่นซอร์ส ทุกคนสามารถเข้าถึงโค้ดและปรับปรุงระบบร่วมกันได้
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-white/10 rounded-full text-sm">React</span>
          <span className="px-3 py-1 bg-white/10 rounded-full text-sm">TypeScript</span>
          <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Python</span>
          <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Flask</span>
          <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Tailwind CSS</span>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
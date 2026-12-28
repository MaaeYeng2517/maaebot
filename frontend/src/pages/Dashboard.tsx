import { Search, Brain, Bell, Clock, Zap, Shield, Globe, Code, Sparkles, TrendingUp, Users, Server, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const features = [
    {
      icon: Search,
      title: 'ค้นหาข้อมูลอัจฉริยะ',
      description: 'ค้นหาข้อมูลจากเว็บและแหล่งข้อมูลต่างๆ ได้อย่างรวดเร็วและแม่นยำ รองรับการค้นหาทั้งภาษาไทยและอังกฤษ',
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Brain,
      title: 'วิเคราะห์ข้อมูลอัตโนมัติ',
      description: 'ประมวลผล สรุป และดึงคำสำคัญจากผลการค้นหาโดยอัตโนมัติ ด้วยระบบ AI ที่ทันสมัย',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: Bell,
      title: 'แจ้งเตือนหลายช่องทาง',
      description: 'ส่งข้อมูลไปยัง Slack, Discord, Telegram ผ่าน Webhook ได้ตามต้องการ รองรับทุกแพลตฟอร์ม',
      color: 'from-green-500 to-green-600',
    },
    {
      icon: Clock,
      title: 'จัดการงานตามกำหนดเวลา',
      description: 'ตั้งเวลาให้บอททำงานอัตโนมัติ เช่น ค้นหาข่าวทุกชั่วโมง หรือตรวจสอบข้อมูลรายวัน',
      color: 'from-orange-500 to-orange-600',
    },
  ];

  const stats = [
    { icon: Zap, label: 'ความเร็ว', value: '< 1 วินาที' },
    { icon: Shield, label: 'เสถียรภาพ', value: '99.9% uptime' },
    { icon: Globe, label: 'รองรับภาษา', value: 'ไทย/อังกฤษ' },
    { icon: Code, label: 'API', value: 'RESTful' },
  ];

  const quickActions = [
    { title: 'ค้นหาข้อมูล', description: 'เริ่มต้นค้นหาข้อมูลที่คุณต้องการ', icon: Search, color: 'bg-blue-500' },
    { title: 'ดูงานอัตโนมัติ', description: 'จัดการและตั้งค่างานที่ต้องการให้ทำงานอัตโนมัติ', icon: Clock, color: 'bg-purple-500' },
    { title: 'ตรวจสอบสถานะ', description: 'ดูสถานะการทำงานของระบบแบบเรียลไทม์', icon: Server, color: 'bg-green-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="text-white/80 text-sm">ยินดีต้อนรับสู่ระบบอัตโนมัติอัจฉริยะ</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">MaaeBot</h1>
          <p className="text-xl text-white/90 mb-6 max-w-2xl">
            ระบบอัตโนมัติอัจฉริยะที่จะช่วยคุณค้นหาข้อมูล วิเคราะห์ และจัดการงานต่างๆ ได้อย่างมีประสิทธิภาพ
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm">พร้อมใช้งานทันที</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
              <Users className="w-5 h-5" />
              <span className="text-sm">ออกแบบมาเพื่อคนไทย</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <p className="font-bold text-gray-900">{item.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer group">
              <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{action.description}</p>
              <div className="flex items-center text-blue-600 text-sm font-medium">
                เริ่มต้น <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">ความสามารถเด่นของระบบ</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">เคล็ดลับการใช้งาน</h3>
            <p className="text-gray-700 mb-4">
              เริ่มต้นใช้งานง่ายๆ เพียงคลิกที่แท็บ "ค้นหาข้อมูล" แล้วพิมพ์สิ่งที่คุณต้องการค้นหา ระบบจะแสดงผลลัพธ์พร้อมการวิเคราะห์โดยอัตโนมัติ
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white rounded-full text-sm text-emerald-700 border border-emerald-200">ลองค้นหา "ข่าวเทคโนโลยีล่าสุด"</span>
              <span className="px-3 py-1 bg-white rounded-full text-sm text-emerald-700 border border-emerald-200">ตั้งค่างานแจ้งเตือนรายวัน</span>
              <span className="px-3 py-1 bg-white rounded-full text-sm text-emerald-700 border border-emerald-200">ตรวจสอบสถานะระบบ</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
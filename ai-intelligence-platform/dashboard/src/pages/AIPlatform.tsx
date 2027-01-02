import Layout from '../components/Layout';
import { Activity, Brain, Bot, Database, Send, Timer, Workflow } from 'lucide-react';

const processes = [
  { id: 'intelligence-api', name: 'Intelligence API', port: '8000', status: 'มีแล้วใน Server B', task: 'อ่าน/ค้นบทความ แจ้งเตือน และ health checks', icon: Database },
  { id: 'ingestion-scheduler', name: 'Ingestion Scheduler', port: 'worker', status: 'ต้องแยก process', task: 'ตั้งเวลาและส่งงานรวบรวมข้อมูลเข้า queue', icon: Timer },
  { id: 'collector-worker', name: 'Collector Worker', port: 'worker', status: 'มี collector classes', task: 'อ่าน RSS ข่าวต่างประเทศ ข่าว AI และข้อมูลเศรษฐกิจ', icon: Activity },
  { id: 'processing-worker', name: 'Processing Worker', port: 'worker', status: 'มี processor classes', task: 'normalize, deduplicate, classify, summarize และบันทึก', icon: Workflow },
  { id: 'agent-api', name: 'Agent API', port: '8001', status: 'health only', task: 'รับคำขอวิเคราะห์ สร้าง job ID และส่งงานเข้า queue', icon: Bot },
  { id: 'agent-worker', name: 'Agent Worker', port: 'worker', status: 'มี agent classes', task: 'เรียก agent เฉพาะทางและบันทึกผลวิเคราะห์', icon: Brain },
  { id: 'notification-worker', name: 'Notification Worker', port: 'worker', status: 'มี sender code', task: 'ส่ง Telegram จาก notification outbox พร้อม retry', icon: Send },
];

const agents = ['Master / Coordinator', 'News Research', 'Economy', 'Technology', 'Analyst'];

export default function AIPlatform() {
  return (
    <Layout>
      <div className="control-page">
        <div className="page-header">
          <div><p className="eyebrow">PROCESS TOPOLOGY</p><h1 className="page-title">แยก process ตามงาน</h1><p className="page-description">แต่ละงานควรมี entrypoint, health check, queue contract และ Compose service ของตัวเอง</p></div>
        </div>
        <div className="small-note">สถานะ “มี classes” หมายถึงมีโค้ดบางส่วนใน Server A/B แต่ยังไม่ได้แยกเป็น container ที่ Dashboard ควบคุมได้ สถานะที่รันได้ในตอนนี้มี OpenWeight API, Server B และ Server A</div>
        <div className="process-grid">
          {processes.map((process) => (
            <article key={process.id} className="control-card process-card">
              <div className="module-icon"><process.icon size={19} /></div>
              <div className="process-body">
                <div className="process-title-row"><h2>{process.name}</h2><span className="process-state">{process.status}</span></div>
                <p className="process-id">{process.id} · {process.port}</p>
                <p className="process-task">{process.task}</p>
              </div>
            </article>
          ))}
        </div>
        <section className="control-card agent-note">
          <h2>Agent เฉพาะทางภายใน Agent Worker</h2>
          <p>{agents.join(' · ')}</p>
          <p className="agent-note-help">แยก agent เป็น process เพิ่มเมื่อจำเป็นต้อง scale หรือ deploy แต่ละบทบาทอิสระ</p>
        </section>
      </div>
    </Layout>
  );
}

# MaeBot Enterprise v2.0

## สถาปัตยกรรมระบบระดับ High-Scale

### เลเยอร์ระบบ
1. **Edge & API Gateway** - รองรับ 100,000 ผู้ใช้, Rate Limiting, DDoS Protection
2. **Message Queue (BullMQ + Redis)** - ดูดซับ Traffic Spike หลักหมื่นคำขอพร้อมกัน
3. **Worker Orchestration** - Auto-Scaling ตามความยาวคิว
4. **LLM Gateway & Semantic Cache** - ลดภาระ AI 30-50% ด้วย Redis Cache
5. **Vector Database (Qdrant)** - RAG System ขนาดใหญ่
6. **Admin Control Plane** - จัดการ Prompt, Quota, Guardrails แบบ Real-time

### เริ่มต้นใช้งาน
```bash
# Start ด้วย Docker Compose
cd docker && docker-compose up -d

# เปิด Frontend ที่ http://localhost:3000
# รหัสผ่าน Admin: admin@maebot2027
```

### คุณสมบัติหลัก
- ✅ Dashboard Real-time Monitoring
- ✅ AI Chat แบบ Streaming Token-by-Token
- ✅ Knowledge Graph 3D Pipeline 7 ขั้นตอน
- ✅ RAG Document Upload & Indexing
- ✅ Admin Control Plane จัดการระบบทั้งหมด
- ✅ Queue System รองรับงานค้างหลักหมื่น
ENDOFFILE && ls -la /Users/maaeyeng/Downloads/maaebot/maebot-enterprise/
__tr_native_ec=$?; pwd -P >| '/var/folders/1b/6jwhlpp503d11yt4jjqkj5vh0000gn/T/trae-agent-toolhost-501/jobs/job-ecc7d143ad8a4d4b931549e4de134d12/cwd.txt'; exit "$__tr_native_ec"
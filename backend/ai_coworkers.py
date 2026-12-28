from typing import Dict, List, Optional, Any
from datetime import datetime
from enum import Enum
from loguru import logger
from pydantic import BaseModel
import json


class CoworkerRole(str, Enum):
    RESEARCHER = "researcher"
    ANALYST = "analyst"
    WRITER = "writer"
    MONITOR = "monitor"
    COORDINATOR = "coordinator"
    ALERT = "alert"


class CoworkerStatus(str, Enum):
    IDLE = "idle"
    WORKING = "working"
    WAITING = "waiting"
    ERROR = "error"


class AICoworker(BaseModel):
    id: str
    name: str
    role: CoworkerRole
    description: str
    system_prompt: str
    skills: List[str]
    tools: List[str]
    status: CoworkerStatus = CoworkerStatus.IDLE
    memory: Dict[str, Any] = {}
    last_active: Optional[datetime] = None
    current_task: Optional[str] = None
    requires_approval: bool = False
    approval_threshold: float = 0.8


class CoworkerMemory:
    def __init__(self, coworker_id: str):
        self.coworker_id = coworker_id
        self.context: List[Dict] = []
        self.knowledge_base: Dict[str, Any] = {}
        self.session_data: Dict[str, Any] = {}

    def add_context(self, role: str, content: str, metadata: Optional[Dict] = None):
        self.context.append({
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat(),
            "metadata": metadata or {}
        })
        if len(self.context) > 100:
            self.context = self.context[-50:]

    def store_knowledge(self, key: str, value: Any):
        self.knowledge_base[key] = {
            "value": value,
            "updated_at": datetime.now().isoformat()
        }

    def get_knowledge(self, key: str) -> Optional[Any]:
        if key in self.knowledge_base:
            return self.knowledge_base[key]["value"]
        return None

    def get_recent_context(self, limit: int = 10) -> List[Dict]:
        return self.context[-limit:]


class CoworkerSkill:
    def __init__(self, name: str, description: str, execute_fn):
        self.name = name
        self.description = description
        self.execute_fn = execute_fn

    def execute(self, *args, **kwargs):
        return self.execute_fn(*args, **kwargs)


class CoworkerRoutine:
    def __init__(self, name: str, cron_expression: str, task: str, enabled: bool = True):
        self.name = name
        self.cron_expression = cron_expression
        self.task = task
        self.enabled = enabled
        self.last_run: Optional[datetime] = None
        self.next_run: Optional[datetime] = None


class ApprovalRequest(BaseModel):
    id: str
    coworker_id: str
    task: str
    description: str
    confidence: float
    action_details: Dict[str, Any]
    created_at: datetime
    status: str = "pending"
    approved: Optional[bool] = None
    approver_id: Optional[str] = None
    response_at: Optional[datetime] = None


class AICoworkerManager:
    def __init__(self):
        self.coworkers: Dict[str, AICoworker] = {}
        self.memories: Dict[str, CoworkerMemory] = {}
        self.skills: Dict[str, CoworkerSkill] = {}
        self.routines: List[CoworkerRoutine] = []
        self.approval_queue: List[ApprovalRequest] = []
        self.activity_log: List[Dict] = []
        self._initialize_default_coworkers()
        self._register_default_skills()
        self._register_default_routines()

    def _initialize_default_coworkers(self):
        default_coworkers = [
            AICoworker(
                id="researcher_001",
                name="นักวิจัยข้อมูล",
                role=CoworkerRole.RESEARCHER,
                description="ค้นหาและรวบรวมข้อมูลจากแหล่งต่างๆ อย่างละเอียด",
                system_prompt="คุณเป็นนักวิจัยที่เชี่ยวชาญในการค้นหาข้อมูลจากแหล่งต่างๆ รวมถึง RSS, เว็บไซต์, และ API ต่างๆ คุณทำงานอย่างเป็นระบบ รวดเร็ว และถูกต้อง",
                skills=["rss_collection", "web_search", "data_verification"],
                tools=["browser", "shell", "files"],
                requires_approval=False
            ),
            AICoworker(
                id="analyst_001",
                name="นักวิเคราะห์ AI",
                role=CoworkerRole.ANALYST,
                description="วิเคราะห์เนื้อหา ประเมินความสำคัญ และผลกระทบของข่าวสาร",
                system_prompt="คุณเป็นนักวิเคราะห์ที่เชี่ยวชาญในการประเมินความสำคัญของข่าวสาร จัดระดับความเสี่ยง และสรุปผลกระทบอย่างถูกต้อง",
                skills=["sentiment_analysis", "impact_assessment", "priority_ranking"],
                tools=["openai", "database"],
                requires_approval=False
            ),
            AICoworker(
                id="writer_001",
                name="นักเขียนรายงาน",
                role=CoworkerRole.WRITER,
                description="เขียนรายงาน สรุปข่าว และข้อความแจ้งเตือนในรูปแบบที่อ่านง่าย",
                system_prompt="คุณเป็นนักเขียนที่เชี่ยวชาญในการสร้างรายงานและข้อความแจ้งเตือนในภาษาไทยที่ชัดเจน กระชับ และเข้าใจง่าย",
                skills=["report_generation", "alert_writing", "summary_creation"],
                tools=["templates", "telegram"],
                requires_approval=False
            ),
            AICoworker(
                id="monitor_001",
                name="ผู้เฝ้าดูสถานะ",
                role=CoworkerRole.MONITOR,
                description="ตรวจสอบสถานะระบบ ติดตามการทำงาน และแจ้งเตือนเมื่อพบปัญหา",
                system_prompt="คุณเป็นผู้เฝ้าดูระบบที่เชี่ยวชาญในการตรวจสอบสถานะการทำงานของระบบทั้งหมด ติดตามประสิทธิภาพ และแจ้งเตือนทันทีเมื่อพบปัญหา",
                skills=["system_monitoring", "performance_tracking", "error_detection"],
                tools=["metrics", "logs", "alerts"],
                requires_approval=False
            ),
            AICoworker(
                id="coordinator_001",
                name="ผู้ประสานงาน",
                role=CoworkerRole.COORDINATOR,
                description="ประสานงานระหว่างผู้ช่วย AI แต่ละตัว จัดลำดับงาน และติดตามความคืบหน้า",
                system_prompt="คุณเป็นผู้ประสานงานที่เชี่ยวชาญในการจัดการงานระหว่างทีม AI จัดลำดับความสำคัญ และติดตามความคืบหน้าของงานทั้งหมด",
                skills=["task_scheduling", "team_coordination", "progress_tracking"],
                tools=["scheduler", "database", "communication"],
                requires_approval=True,
                approval_threshold=0.7
            ),
            AICoworker(
                id="alert_001",
                name="ผู้แจ้งเตือนสำคัญ",
                role=CoworkerRole.ALERT,
                description="จัดการการแจ้งเตือนระดับสูง ตรวจสอบความถูกต้อง และส่งแจ้งเตือนไปยังผู้ใช้",
                system_prompt="คุณเป็นผู้จัดการการแจ้งเตือนที่เชี่ยวชาญในการประเมินความสำคัญของเหตุการณ์ ตรวจสอบความถูกต้อง และส่งแจ้งเตือนไปยังผู้ใช้อย่างรวดเร็ว",
                skills=["alert_escalation", "urgency_assessment", "notification_sending"],
                tools=["telegram", "priority_queue"],
                requires_approval=True,
                approval_threshold=0.9
            )
        ]

        for coworker in default_coworkers:
            self.coworkers[coworker.id] = coworker
            self.memories[coworker.id] = CoworkerMemory(coworker.id)

        logger.info(f"✅ Initialized {len(self.coworkers)} AI Coworkers")

    def _register_default_skills(self):
        self.skills["rss_collection"] = CoworkerSkill(
            name="rss_collection",
            description="รวบรวมข้อมูลจาก RSS Feed",
            execute_fn=lambda *args, **kwargs: logger.info("Executing RSS collection skill")
        )
        self.skills["web_search"] = CoworkerSkill(
            name="web_search",
            description="ค้นหาข้อมูลจากเว็บไซต์",
            execute_fn=lambda *args, **kwargs: logger.info("Executing web search skill")
        )
        self.skills["sentiment_analysis"] = CoworkerSkill(
            name="sentiment_analysis",
            description="วิเคราะห์ความรู้สึกของข้อความ",
            execute_fn=lambda *args, **kwargs: logger.info("Executing sentiment analysis skill")
        )
        self.skills["report_generation"] = CoworkerSkill(
            name="report_generation",
            description="สร้างรายงานประจำวัน",
            execute_fn=lambda *args, **kwargs: logger.info("Executing report generation skill")
        )
        logger.info(f"✅ Registered {len(self.skills)} skills")

    def _register_default_routines(self):
        routines = [
            CoworkerRoutine(
                name="collect_news",
                cron_expression="*/15 * * * *",
                task="รวบรวมข่าวจากแหล่งข้อมูลทุก 15 นาที"
            ),
            CoworkerRoutine(
                name="analyze_articles",
                cron_expression="*/20 * * * *",
                task="วิเคราะห์บทความที่รอการประมวลผล"
            ),
            CoworkerRoutine(
                name="send_morning_report",
                cron_expression="0 8 * * *",
                task="ส่งรายงานประจำเช้าเวลา 08:00 น."
            ),
            CoworkerRoutine(
                name="send_afternoon_report",
                cron_expression="0 12 * * *",
                task="ส่งรายงานประจำบ่ายเวลา 12:00 น."
            ),
            CoworkerRoutine(
                name="send_evening_report",
                cron_expression="0 18 * * *",
                task="ส่งรายงานประจำเย็นเวลา 18:00 น."
            ),
            CoworkerRoutine(
                name="system_health_check",
                cron_expression="*/5 * * * *",
                task="ตรวจสอบสุขภาพระบบทุก 5 นาที"
            )
        ]
        self.routines.extend(routines)
        logger.info(f"✅ Registered {len(self.routines)} routines")

    def get_all_coworkers(self):
        return list(self.coworkers.values())

    def get_coworker_status(self):
        return [
            {
                "id": cw.id,
                "name": cw.name,
                "role": cw.role,
                "status": cw.status,
                "current_task": cw.current_task
            }
            for cw in self.coworkers.values()
        ]

    def get_coworker(self, coworker_id: str) -> Optional[AICoworker]:
        return self.coworkers.get(coworker_id)

    def list_coworkers(self) -> List[AICoworker]:
        return list(self.coworkers.values())

    def assign_task(self, coworker_id: str, task: str, task_details: Dict = None) -> bool:
        coworker = self.get_coworker(coworker_id)
        if not coworker:
            logger.error(f"Coworker {coworker_id} not found")
            return False
        
        coworker.status = CoworkerStatus.WORKING
        coworker.current_task = task
        coworker.last_active = datetime.now()
        
        memory = self.memories.get(coworker_id)
        if memory:
            memory.add_context("system", f"ได้รับงาน: {task}", task_details)
        
        self._log_activity(coworker_id, "task_assigned", {"task": task, "details": task_details})
        logger.info(f"📋 Assigned task to {coworker.name}: {task}")
        return True

    def complete_task(self, coworker_id: str, result: Dict = None) -> bool:
        coworker = self.get_coworker(coworker_id)
        if not coworker:
            return False
        
        coworker.status = CoworkerStatus.IDLE
        coworker.current_task = None
        coworker.last_active = datetime.now()
        
        memory = self.memories.get(coworker_id)
        if memory:
            memory.add_context("system", f"งานเสร็จสมบูรณ์", result)
        
        self._log_activity(coworker_id, "task_completed", result)
        logger.info(f"✅ {coworker.name} completed task")
        return True

    def request_approval(self, coworker_id: str, task: str, confidence: float, details: Dict) -> str:
        request_id = f"req_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        request = ApprovalRequest(
            id=request_id,
            coworker_id=coworker_id,
            task=task,
            description=f"ขออนุมัติดำเนินการ: {task}",
            confidence=confidence,
            action_details=details,
            created_at=datetime.now()
        )
        self.approval_queue.append(request)
        logger.info(f"🔐 Approval requested: {task} (confidence: {confidence:.2f})")
        return request_id

    def approve_request(self, request_id: str, approved: bool, approver_id: str):
        for req in self.approval_queue:
            if req.id == request_id and req.status == "pending":
                req.status = "resolved"
                req.approved = approved
                req.approver_id = approver_id
                req.response_at = datetime.now()
                logger.info(f"✅ Request {request_id} {'approved' if approved else 'rejected'} by {approver_id}")
                return True
        return False

    def get_activity_log(self, limit: int = 50) -> List[Dict]:
        return self.activity_log[-limit:]

    def _log_activity(self, coworker_id: str, action: str, details: Dict = None):
        self.activity_log.append({
            "coworker_id": coworker_id,
            "action": action,
            "timestamp": datetime.now().isoformat(),
            "details": details or {}
        })
        if len(self.activity_log) > 1000:
            self.activity_log = self.activity_log[-500:]

    def get_status_report(self) -> Dict:
        return {
            "total_coworkers": len(self.coworkers),
            "active_coworkers": sum(1 for c in self.coworkers.values() if c.status == CoworkerStatus.WORKING),
            "pending_approvals": len([r for r in self.approval_queue if r.status == "pending"]),
            "total_skills": len(self.skills),
            "total_routines": len(self.routines),
            "recent_activity": self.get_activity_log(10)
        }


coworker_manager = AICoworkerManager()
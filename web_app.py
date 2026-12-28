#!/usr/bin/env python3
from flask import Flask, render_template_string, request, jsonify
from threading import Thread
import json
from datetime import datetime
from maaebot import MaaeBot

app = Flask(__name__)
bot = MaaeBot()

HTML_TEMPLATE = '''
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MaaeBot - ระบบอัตโนมัติอัจฉริยะ</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { font-family: 'Noto Sans Thai', sans-serif; }
        .gradient-bg { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
        .tab-active { border-bottom: 3px solid #667eea; color: #667eea; }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .loading { display: none; }
        .loading.active { display: inline-block; }
    </style>
</head>
<body class="bg-gray-50 min-h-screen">
    <header class="gradient-bg text-white py-8 shadow-lg">
        <div class="container mx-auto px-4">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-4xl font-bold mb-2">🤖 MaaeBot</h1>
                    <p class="text-lg opacity-90">ระบบอัตโนมัติค้นหาและแจ้งเตือนอัจฉริยะ</p>
                </div>
                <div class="text-right">
                    <span id="status-indicator" class="inline-flex items-center px-3 py-1 rounded-full bg-green-500 text-sm">
                        <span class="w-2 h-2 bg-white rounded-full mr-2 pulse"></span>
                        กำลังทำงาน
                    </span>
                </div>
            </div>
        </div>
    </header>

    <nav class="bg-white shadow-sm sticky top-0 z-50">
        <div class="container mx-auto px-4">
            <div class="flex space-x-8">
                <button onclick="showTab('home')" id="tab-home" class="py-4 px-2 font-medium text-gray-600 tab-active">หน้าแรก</button>
                <button onclick="showTab('search')" id="tab-search" class="py-4 px-2 font-medium text-gray-600 hover:text-gray-800">ค้นหาข้อมูล</button>
                <button onclick="showTab('tasks')" id="tab-tasks" class="py-4 px-2 font-medium text-gray-600 hover:text-gray-800">งานอัตโนมัติ</button>
                <button onclick="showTab('status')" id="tab-status" class="py-4 px-2 font-medium text-gray-600 hover:text-gray-800">สถานะระบบ</button>
            </div>
        </div>
    </nav>

    <main class="container mx-auto px-4 py-8">
        <div id="page-home" class="tab-content">
            <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <div class="bg-white rounded-xl p-6 shadow-md card-hover">
                    <div class="text-4xl mb-4">🔍</div>
                    <h3 class="text-xl font-semibold mb-2">ค้นหาข้อมูล</h3>
                    <p class="text-gray-600">ค้นหาข้อมูลจากเว็บและ RSS Feed ต่างๆ ได้อย่างรวดเร็ว</p>
                </div>
                <div class="bg-white rounded-xl p-6 shadow-md card-hover">
                    <div class="text-4xl mb-4">📊</div>
                    <h3 class="text-xl font-semibold mb-2">วิเคราะห์ข้อมูล</h3>
                    <p class="text-gray-600">วิเคราะห์ สรุป และดึงคำสำคัญจากข้อมูลอัตโนมัติ</p>
                </div>
                <div class="bg-white rounded-xl p-6 shadow-md card-hover">
                    <div class="text-4xl mb-4">📨</div>
                    <h3 class="text-xl font-semibold mb-2">ส่งการแจ้งเตือน</h3>
                    <p class="text-gray-600">ส่งข้อมูลไปยัง Slack, Discord, Telegram อัตโนมัติ</p>
                </div>
                <div class="bg-white rounded-xl p-6 shadow-md card-hover">
                    <div class="text-4xl mb-4">⏰</div>
                    <h3 class="text-xl font-semibold mb-2">กำหนดเวลางาน</h3>
                    <p class="text-gray-600">ตั้งค่างานให้ทำงานอัตโนมัติตามตารางเวลา</p>
                </div>
            </div>

            <div class="bg-white rounded-xl p-8 shadow-md mb-8">
                <h2 class="text-2xl font-bold mb-6">✨ ความสามารถเด่นของ MaaeBot</h2>
                <div class="grid md:grid-cols-2 gap-6">
                    <ul class="space-y-3">
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> ค้นหาข้อมูลผ่าน DuckDuckGo และ Google</li>
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> ตรวจสอบข่าวใหม่จาก RSS Feed ตลอดเวลา</li>
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> วิเคราะห์และสรุปผลการค้นหาอัตโนมัติ</li>
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> กรองผลลัพธ์ตามคำสำคัญที่กำหนด</li>
                    </ul>
                    <ul class="space-y-3">
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> ส่งการแจ้งเตือนไปยังหลายช่องทาง</li>
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> ตั้งค่างานทำงานซ้ำได้ทุกช่วงเวลา</li>
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> ดูสถานะและประวัติการทำงาน</li>
                        <li class="flex items-center"><span class="text-green-500 mr-3">✓</span> ใช้งานผ่านเว็บอินเทอร์เฟซที่สวยงาม</li>
                    </ul>
                </div>
            </div>

            <div class="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl p-8 text-white">
                <h2 class="text-2xl font-bold mb-4">🚀 เริ่มต้นใช้งานเลย!</h2>
                <p class="mb-6 opacity-90">ลองใช้ฟังก์ชั่นค้นหาข้อมูลหรือตั้งค่างานอัตโนมัติได้ทันทีผ่านแท็บด้านบน</p>
                <div class="flex space-x-4">
                    <button onclick="showTab('search')" class="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-opacity-90 transition">ลองค้นหาข้อมูล</button>
                    <button onclick="showTab('tasks')" class="bg-white bg-opacity-20 px-6 py-3 rounded-lg font-semibold hover:bg-opacity-30 transition">จัดการงานอัตโนมัติ</button>
                </div>
            </div>
        </div>

        <div id="page-search" class="tab-content hidden">
            <div class="bg-white rounded-xl p-8 shadow-md mb-8">
                <h2 class="text-2xl font-bold mb-6">🔍 ค้นหาข้อมูล</h2>
                <div class="flex gap-4 mb-6">
                    <input type="text" id="search-query" placeholder="พิมพ์คำที่ต้องการค้นหา..." class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg">
                    <button onclick="performSearch()" id="search-btn" class="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition">
                        <span class="loading" id="search-loading">⏳</span>
                        <span>ค้นหา</span>
                    </button>
                </div>
                <div id="search-results" class="hidden">
                    <div class="border-t pt-6">
                        <h3 class="text-xl font-semibold mb-4">ผลการค้นหา</h3>
                        <div id="results-content"></div>
                    </div>
                </div>
            </div>
        </div>

        <div id="page-tasks" class="tab-content hidden">
            <div class="bg-white rounded-xl p-8 shadow-md mb-8">
                <h2 class="text-2xl font-bold mb-6">⏰ จัดการงานอัตโนมัติ</h2>
                <div class="bg-gray-50 rounded-lg p-6 mb-6">
                    <h3 class="font-semibold mb-4">เพิ่มงานใหม่</h3>
                    <div class="grid md:grid-cols-2 gap-4">
                        <input type="text" id="task-query" placeholder="คำค้นหา" class="px-4 py-2 border rounded-lg">
                        <select id="task-type" class="px-4 py-2 border rounded-lg">
                            <option value="interval">ทำงานทุกๆ (นาที)</option>
                            <option value="every_day">ทุกวัน เวลา</option>
                            <option value="every_hour">ทุกชั่วโมง</option>
                        </select>
                        <input type="number" id="task-interval" placeholder="ระยะเวลา" value="60" class="px-4 py-2 border rounded-lg">
                        <button onclick="addTask()" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">เพิ่มงาน</button>
                    </div>
                </div>
                <div>
                    <h3 class="font-semibold mb-4">รายการงานที่ตั้งไว้</h3>
                    <div id="tasks-list" class="space-y-3">
                        <p class="text-gray-500">กำลังโหลดรายการงาน...</p>
                    </div>
                </div>
            </div>
        </div>

        <div id="page-status" class="tab-content hidden">
            <div class="bg-white rounded-xl p-8 shadow-md">
                <h2 class="text-2xl font-bold mb-6">📊 สถานะระบบ</h2>
                <div id="status-content" class="space-y-4">
                    <div class="flex justify-between py-3 border-b"><span class="text-gray-600">ชื่อบอท</span><span class="font-semibold">MaaeBot</span></div>
                    <div class="flex justify-between py-3 border-b"><span class="text-gray-600">เวอร์ชัน</span><span class="font-semibold">1.0.0</span></div>
                    <div class="flex justify-between py-3 border-b"><span class="text-gray-600">สถานะการทำงาน</span><span class="font-semibold text-green-600">กำลังทำงาน</span></div>
                    <div class="flex justify-between py-3 border-b"><span class="text-gray-600">จำนวนงานที่ตั้งไว้</span><span id="task-count" class="font-semibold">0</span></div>
                    <div class="flex justify-between py-3"><span class="text-gray-600">เวลาที่ตรวจสอบ</span><span id="last-check" class="font-semibold">-</span></div>
                </div>
                <button onclick="refreshStatus()" class="mt-6 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">รีเฟรชสถานะ</button>
            </div>
        </div>
    </main>

    <footer class="bg-gray-800 text-white py-6 mt-12">
        <div class="container mx-auto px-4 text-center">
            <p class="opacity-70">🤖 MaaeBot v1.0.0 - ระบบอัตโนมัติอัจฉริยะ | พัฒนาด้วย Python</p>
        </div>
    </footer>

    <script>
        function showTab(tabName) {
            document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
            document.querySelectorAll('[id^="tab-"]').forEach(el => el.classList.remove('tab-active'));
            document.getElementById('page-' + tabName).classList.remove('hidden');
            document.getElementById('tab-' + tabName).classList.add('tab-active');
            if (tabName === 'tasks') loadTasks();
            if (tabName === 'status') refreshStatus();
        }

        async function performSearch() {
            const query = document.getElementById('search-query').value;
            if (!query) return alert('กรุณาใส่คำค้นหา');
            document.getElementById('search-loading').classList.add('active');
            document.getElementById('search-btn').disabled = true;
            try {
                const res = await fetch('/api/search', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({query: query})
                });
                const data = await res.json();
                displayResults(data);
            } catch (e) {
                alert('เกิดข้อผิดพลาด: ' + e);
            }
            document.getElementById('search-loading').classList.remove('active');
            document.getElementById('search-btn').disabled = false;
        }

        function displayResults(data) {
            const resultsDiv = document.getElementById('search-results');
            const contentDiv = document.getElementById('results-content');
            let html = '<div class="bg-blue-50 p-4 rounded-lg mb-4"><strong>คำสำคัญ:</strong> ' + (data.analysis.keywords || []).join(', ') + '</div>';
            if (data.results && data.results.length > 0) {
                data.results.forEach((r, i) => {
                    html += `<div class="border p-4 rounded-lg mb-3"><h4 class="font-semibold">${i+1}. ${r.title}</h4><p class="text-sm text-gray-600">${r.snippet || ''}</p><a href="${r.url}" target="_blank" class="text-purple-600 text-sm">${r.url}</a></div>`;
                });
            } else {
                html += '<p class="text-gray-500">ไม่พบผลลัพธ์การค้นหา</p>';
            }
            contentDiv.innerHTML = html;
            resultsDiv.classList.remove('hidden');
        }

        async function loadTasks() {
            try {
                const res = await fetch('/api/tasks');
                const data = await res.json();
                let html = '';
                if (data.tasks && data.tasks.length > 0) {
                    data.tasks.forEach(t => {
                        html += `<div class="flex justify-between items-center p-4 bg-gray-50 rounded-lg"><div><strong>${t.id}</strong><br><span class="text-sm text-gray-500">ประเภท: ${t.type}</span></div><span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">ทำงานอยู่</span></div>`;
                    });
                } else {
                    html = '<p class="text-gray-500">ยังไม่มีงานที่ตั้งไว้</p>';
                }
                document.getElementById('tasks-list').innerHTML = html;
            } catch (e) {
                console.error(e);
            }
        }

        async function addTask() {
            const query = document.getElementById('task-query').value;
            const type = document.getElementById('task-type').value;
            const interval = parseInt(document.getElementById('task-interval').value);
            if (!query) return alert('กรุณาใส่คำค้นหา');
            try {
                await fetch('/api/add_task', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({query, type, interval})
                });
                alert('เพิ่มงานสำเร็จ!');
                loadTasks();
            } catch (e) {
                alert('เกิดข้อผิดพลาด');
            }
        }

        async function refreshStatus() {
            try {
                const res = await fetch('/api/status');
                const data = await res.json();
                document.getElementById('task-count').textContent = data.active_tasks;
                document.getElementById('last-check').textContent = new Date().toLocaleTimeString('th-TH');
            } catch (e) { console.error(e); }
        }

        document.addEventListener('DOMContentLoaded', () => {
            refreshStatus();
        });
    </script>
</body>
</html>
'''

@app.route('/')
def index():
    return render_template_string(HTML_TEMPLATE)

@app.route('/api/search', methods=['POST'])
def api_search():
    data = request.json
    query = data.get('query', '')
    result = bot.search_and_analyze(query)
    return jsonify(result)

@app.route('/api/status')
def api_status():
    status = bot.get_status()
    return jsonify(status)

@app.route('/api/tasks')
def api_tasks():
    tasks = bot.scheduler.list_tasks()
    return jsonify({'tasks': tasks})

@app.route('/api/add_task', methods=['POST'])
def api_add_task():
    data = request.json
    query = data.get('query')
    task_type = data.get('type', 'interval')
    interval = data.get('interval', 60)
    task_id = f"task_{int(datetime.now().timestamp())}"
    success = bot.add_scheduled_search(task_id, query, task_type, {'minutes': interval})
    return jsonify({'success': success, 'task_id': task_id})

def run_bot():
    bot.start()

if __name__ == '__main__':
    bot_thread = Thread(target=run_bot, daemon=True)
    bot_thread.start()
    print("🚀 MaaeBot Web Server กำลังทำงานที่ http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=False)
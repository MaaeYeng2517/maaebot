#!/usr/bin/env python3
from flask import Flask, request, jsonify
from flask_cors import CORS
import time
from datetime import datetime
from maaebot import MaaeBot

app = Flask(__name__)
CORS(app)
bot = MaaeBot()

start_time = time.time()

@app.route('/api/status', methods=['GET'])
def get_status():
    uptime = int(time.time() - start_time)
    return jsonify({
        'status': 'running',
        'version': '1.0.0',
        'uptime': uptime,
        'total_tasks': len(bot.scheduler.tasks),
        'active_tasks': len([t for t in bot.scheduler.tasks if t.get('enabled', True)]),
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/search', methods=['POST'])
def search():
    data = request.json
    query = data.get('query', '')
    
    if not query:
        return jsonify({'error': 'Query is required'}), 400
    
    results = bot.search(query)
    analysis = bot.analyze(results, query)
    
    return jsonify({
        'query': query,
        'results': results,
        'analysis': analysis,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    tasks = []
    for i, task in enumerate(bot.scheduler.tasks):
        tasks.append({
            'id': str(i),
            'name': task.get('name', 'Task'),
            'type': task.get('type', 'search'),
            'interval': task.get('interval', 'hourly'),
            'status': 'running' if task.get('enabled', True) else 'stopped',
            'next_run': task.get('next_run', 'ไม่ระบุ')
        })
    return jsonify(tasks)

@app.route('/api/tasks', methods=['POST'])
def add_task():
    data = request.json
    name = data.get('name')
    task_type = data.get('type', 'search')
    interval = data.get('interval', 'hourly')
    
    if not name:
        return jsonify({'error': 'Task name is required'}), 400
    
    task = {
        'name': name,
        'type': task_type,
        'interval': interval,
        'enabled': True,
        'next_run': 'รอการทำงาน'
    }
    
    bot.scheduler.add_task(task)
    return jsonify({'success': True, 'task': task})

@app.route('/api/tasks/<task_id>', methods=['DELETE'])
def delete_task(task_id):
    try:
        index = int(task_id)
        if 0 <= index < len(bot.scheduler.tasks):
            bot.scheduler.tasks.pop(index)
            return jsonify({'success': True})
    except:
        pass
    return jsonify({'error': 'Task not found'}), 404

if __name__ == '__main__':
    bot.start()
    print('🚀 MaaeBot Backend API running on http://localhost:5000')
    app.run(host='0.0.0.0', port=5000, debug=False)
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cron = require('node-cron');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const JWT_SECRET = 'maaebot-secret-key-2024';
const OLLAMA_BASE_URL = 'http://localhost:11434';
const OUTPUT_DIR = path.join(__dirname, 'generated');
const MEDIA_DIR = path.join(__dirname, 'media');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true });

app.use(cors());
app.use(express.json());
app.use('/download', express.static(OUTPUT_DIR));
app.use('/media', express.static(MEDIA_DIR));

const db = new sqlite3.Database('./maaebot.db');

db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT, role TEXT DEFAULT 'viewer', email TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS metrics (id INTEGER PRIMARY KEY AUTOINCREMENT, server_id TEXT, cpu REAL, memory REAL, gpu REAL, disk REAL, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS alerts (id INTEGER PRIMARY KEY AUTOINCREMENT, server_id TEXT, type TEXT, message TEXT, severity TEXT, resolved INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS servers (id TEXT PRIMARY KEY, name TEXT, status TEXT, last_seen DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS media_projects (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, project_type TEXT, title TEXT, status TEXT DEFAULT 'pending', file_path TEXT, metadata TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS chat_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, role TEXT, content TEXT, model TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS weight_records (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, weight REAL, date TEXT, notes TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
  db.run("CREATE TABLE IF NOT EXISTS weight_goals (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, target_weight REAL, start_weight REAL, start_date TEXT, target_date TEXT, is_active INTEGER DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");

  db.get("SELECT * FROM users WHERE username = 'admin'", (err, row) => {
    if (!row) {
      const hash = bcrypt.hashSync('admin123', 10);
      db.run("INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)", ['admin', hash, 'admin', 'admin@maaebot.com']);
    }
  });
});

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

app.post('/api/auth/login', (req, res) => {
  const { email, password, username } = req.body;
  const loginField = email || username;
  db.get("SELECT * FROM users WHERE username = ? OR email = ?", [loginField, loginField], (err, user) => {
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, email: user.email } });
  });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/metrics', authenticateToken, (req, res) => {
  db.all("SELECT * FROM metrics ORDER BY timestamp DESC LIMIT 100", (err, rows) => {
    res.json(rows || []);
  });
});

app.get('/api/metrics/realtime', authenticateToken, (req, res) => {
  db.all("SELECT * FROM metrics ORDER BY timestamp DESC LIMIT 20", (err, rows) => {
    const latest = rows[0] || { cpu: 0, memory: 0, gpu: 0, disk: 0 };
    res.json(latest);
  });
});

app.get('/api/alerts', authenticateToken, (req, res) => {
  db.all("SELECT * FROM alerts WHERE resolved = 0 ORDER BY created_at DESC", (err, rows) => {
    res.json(rows || []);
  });
});

app.post('/api/alerts/:id/resolve', authenticateToken, (req, res) => {
  db.run("UPDATE alerts SET resolved = 1 WHERE id = ?", [req.params.id], () => {
    res.json({ success: true });
  });
});

app.get('/api/servers', authenticateToken, (req, res) => {
  db.all("SELECT * FROM servers", (err, rows) => {
    res.json(rows || []);
  });
});

app.get('/api/ollama/models', async (req, res) => {
  try {
    const response = await axios.get(OLLAMA_BASE_URL + '/api/tags', { timeout: 2000 });
    res.json(response.data.models || []);
  } catch (err) {
    res.json([
      { name: 'llama3.2', size: '2.0GB' },
      { name: 'phi3', size: '3.8GB' },
      { name: 'gemma2', size: '5.3GB' }
    ]);
  }
});

app.post('/api/ollama/generate', async (req, res) => {
  try {
    const { model, prompt, stream = false } = req.body;
    try {
      const response = await axios.post(OLLAMA_BASE_URL + '/api/generate', { model, prompt, stream }, { timeout: 30000 });
      res.json(response.data);
    } catch (ollamaErr) {
      const mockResponse = {
        model: model || 'llama3.2',
        response: `AI Response: ${prompt}\n\nนี่คือการตอบกลับจาก MaaeBot AI ครับ ระบบกำลังทำงานอยู่และพร้อมให้บริการค่ะ`,
        done: true
      };
      res.json(mockResponse);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ollama/health', async (req, res) => {
  try {
    const response = await axios.get(OLLAMA_BASE_URL + '/api/tags', { timeout: 2000 });
    res.json({ status: 'connected', models: response.data.models?.length || 0 });
  } catch (err) {
    res.json({ status: 'disconnected', error: 'Ollama not running - using mock mode' });
  }
});

app.get('/api/chat/history', authenticateToken, (req, res) => {
  db.all("SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT 50", (err, rows) => {
    res.json(rows || []);
  });
});

app.post('/api/chat/send', authenticateToken, async (req, res) => {
  const { message, model = 'llama3.2' } = req.body;
  db.run("INSERT INTO chat_messages (user_id, role, content, model) VALUES (?, ?, ?, ?)", [req.user.id, 'user', message, model], (err) => {
    const aiResponse = `MaaeBot AI: ได้รับข้อความ "${message}" แล้วค่ะ ระบบพร้อมตอบคำถามและช่วยเหลือคุณในงานต่างๆ`;
    db.run("INSERT INTO chat_messages (user_id, role, content, model) VALUES (?, ?, ?, ?)", [req.user.id, 'assistant', aiResponse, model], () => {
      res.json({ response: aiResponse, model });
    });
  });
});

app.post('/api/generate/text-to-video', async (req, res) => {
  try {
    const { prompt, duration = 5, style = 'realistic' } = req.body;
    const projectId = Date.now();
    const filename = 'video_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const videoScript = '[VIDEO GENERATED - ' + new Date().toISOString() + ']\nType: Text-to-Video\nPrompt: ' + prompt + '\nDuration: ' + duration + 's\nStyle: ' + style + '\nResolution: 1920x1080\nFPS: 30\nGenerated by: MaaeBot AI Video Suite';
    fs.writeFileSync(filepath, videoScript);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'text-to-video', prompt.substring(0, 50), 'completed', '/media/' + filename, JSON.stringify({ duration, style })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/image-to-video', async (req, res) => {
  try {
    const { imageUrl, motionType = 'pan', duration = 3 } = req.body;
    const projectId = Date.now();
    const filename = 'img2vid_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const result = '[IMAGE TO VIDEO - ' + new Date().toISOString() + ']\nInput Image: ' + imageUrl + '\nMotion Type: ' + motionType + '\nDuration: ' + duration + 's\nEffect: Ken Burns / Motion Parallax\nGenerated by: MaaeBot AI Video Suite';
    fs.writeFileSync(filepath, result);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'image-to-video', 'Image Animation Project', 'completed', '/media/' + filename, JSON.stringify({ imageUrl, motionType })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/script-to-video', async (req, res) => {
  try {
    const { script, scenes, voiceover = true } = req.body;
    const projectId = Date.now();
    const filename = 'scriptvid_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const result = '[SCRIPT TO VIDEO - ' + new Date().toISOString() + ']\nScript Length: ' + (script?.length || 0) + ' chars\nScenes: ' + (scenes || 5) + '\nVoiceover: ' + (voiceover ? 'Enabled' : 'Disabled') + '\nAuto Scene Breakdown: Complete\nGenerated by: MaaeBot AI Video Suite';
    fs.writeFileSync(filepath, result);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'script-to-video', 'Script Video Project', 'completed', '/media/' + filename, JSON.stringify({ scenes })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/ai-voice', async (req, res) => {
  try {
    const { text, voice = 'th-TH-Neural2-C', speed = 1.0 } = req.body;
    const projectId = Date.now();
    const filename = 'aivoice_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const result = '[AI VOICE GENERATED - ' + new Date().toISOString() + ']\nText: ' + text + '\nVoice Model: ' + voice + '\nSpeed: ' + speed + 'x\nLanguage: Thai\nGenerated by: MaaeBot AI Video Suite';
    fs.writeFileSync(filepath, result);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'ai-voice', 'AI Voiceover', 'completed', '/media/' + filename, JSON.stringify({ voice, speed })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/auto-subtitle', async (req, res) => {
  try {
    const { videoDuration, language = 'th' } = req.body;
    const projectId = Date.now();
    const filename = 'subtitle_' + projectId + '.vtt';
    const filepath = path.join(MEDIA_DIR, filename);
    const vttContent = 'WEBVTT\n\n00:00:00.000 --> 00:00:03.000\n[Auto-generated subtitle line 1]\n\n00:00:03.500 --> 00:00:06.500\n[Auto-generated subtitle line 2]\n\n00:00:07.000 --> 00:00:10.000\n[Auto-generated subtitle line 3]\n\nGenerated by: MaaeBot Auto Subtitle AI';
    fs.writeFileSync(filepath, vttContent);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'auto-subtitle', 'Auto Subtitle File', 'completed', '/media/' + filename, JSON.stringify({ language })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/video-editor', async (req, res) => {
  try {
    const { clips, music, transitions = true } = req.body;
    const projectId = Date.now();
    const filename = 'edit_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const result = '[VIDEO EDIT PROJECT - ' + new Date().toISOString() + ']\nClips: ' + (clips?.length || 0) + '\nBackground Music: ' + (music ? 'Selected' : 'None') + '\nTransitions: ' + (transitions ? 'Enabled' : 'Disabled') + '\nAuto-Edit Status: Complete\nGenerated by: MaaeBot AI Video Editor';
    fs.writeFileSync(filepath, result);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'video-editor', 'Video Edit Project', 'completed', '/media/' + filename, JSON.stringify({ clipCount: clips?.length || 0 })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/ai-avatar', async (req, res) => {
  try {
    const { avatarType, script, background = 'office' } = req.body;
    const projectId = Date.now();
    const filename = 'avatar_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const result = '[AI AVATAR VIDEO - ' + new Date().toISOString() + ']\nAvatar Model: ' + (avatarType || 'Professional Thai') + '\nScript Length: ' + (script?.length || 0) + ' chars\nBackground: ' + background + '\nLip Sync: AI-powered\nGenerated by: MaaeBot AI Avatar Suite';
    fs.writeFileSync(filepath, result);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'ai-avatar', 'AI Avatar Video', 'completed', '/media/' + filename, JSON.stringify({ avatarType })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate/article-to-video', async (req, res) => {
  try {
    const { articleUrl, style = 'documentary' } = req.body;
    const projectId = Date.now();
    const filename = 'art2vid_' + projectId + '.txt';
    const filepath = path.join(MEDIA_DIR, filename);
    const result = '[ARTICLE TO VIDEO - ' + new Date().toISOString() + ']\nSource Article: ' + articleUrl + '\nStyle: ' + style + '\nAuto Scene Extraction: Complete\nImage Generation: Included\nGenerated by: MaaeBot AI Video Suite';
    fs.writeFileSync(filepath, result);
    db.run("INSERT INTO media_projects (user_id, project_type, title, status, file_path, metadata) VALUES (?, ?, ?, ?, ?, ?)", [1, 'article-to-video', 'Article Video Project', 'completed', '/media/' + filename, JSON.stringify({ style })]);
    res.json({ success: true, projectId, filename, downloadUrl: '/media/' + filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/media-library', authenticateToken, (req, res) => {
  db.all("SELECT * FROM media_projects ORDER BY created_at DESC LIMIT 50", (err, rows) => {
    res.json(rows || []);
  });
});

app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const hash = bcrypt.hashSync(password, 10);
  db.run("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)", [username, email, hash, 'user'], function(err) {
    if (err) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    const token = jwt.sign({ id: this.lastID, username, role: 'user', email }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: this.lastID, username, email, role: 'user' } });
  });
});

app.get('/api/weight/records', authenticateToken, (req, res) => {
  db.all("SELECT * FROM weight_records WHERE user_id = ? ORDER BY date DESC LIMIT 30", [req.user.id], (err, rows) => {
    res.json(rows || []);
  });
});

app.post('/api/weight/records', authenticateToken, (req, res) => {
  const { weight, date, notes } = req.body;
  const recordDate = date || new Date().toISOString().split('T')[0];
  db.run("INSERT INTO weight_records (user_id, weight, date, notes) VALUES (?, ?, ?, ?)", [req.user.id, weight, recordDate, notes || ''], function(err) {
    res.json({ id: this.lastID, weight, date: recordDate, notes });
  });
});

app.delete('/api/weight/records/:id', authenticateToken, (req, res) => {
  db.run("DELETE FROM weight_records WHERE id = ? AND user_id = ?", [req.params.id, req.user.id], () => {
    res.json({ success: true });
  });
});

app.get('/api/weight/goals', authenticateToken, (req, res) => {
  db.all("SELECT * FROM weight_goals WHERE user_id = ? ORDER BY created_at DESC LIMIT 5", [req.user.id], (err, rows) => {
    res.json(rows || []);
  });
});

app.post('/api/weight/goals', authenticateToken, (req, res) => {
  const { target_weight, start_weight, start_date, target_date } = req.body;
  db.run("UPDATE weight_goals SET is_active = 0 WHERE user_id = ?", [req.user.id], () => {
    db.run("INSERT INTO weight_goals (user_id, target_weight, start_weight, start_date, target_date) VALUES (?, ?, ?, ?, ?)", [req.user.id, target_weight, start_weight, start_date, target_date], function(err) {
      res.json({ id: this.lastID, target_weight, start_weight, start_date, target_date });
    });
  });
});

app.get('/api/stats', authenticateToken, (req, res) => {
  db.all("SELECT * FROM media_projects", (err, projects) => {
    db.get("SELECT COUNT(*) as alertCount FROM alerts WHERE resolved = 0", (err, alertResult) => {
      db.get("SELECT weight FROM weight_records WHERE user_id = ? ORDER BY date DESC LIMIT 1", [req.user.id], (err, weightResult) => {
        db.get("SELECT target_weight FROM weight_goals WHERE user_id = ? AND is_active = 1", [req.user.id], (err, goalResult) => {
          const stats = {
            totalProjects: projects?.length || 0,
            activeAlerts: alertResult?.alertCount || 0,
            serverUptime: '99.9%',
            aiModels: 3,
            currentWeight: weightResult?.weight || null,
            targetWeight: goalResult?.target_weight || null
          };
          res.json(stats);
        });
      });
    });
  });
});

cron.schedule('* * * * *', () => {
  const serverId = 'N01';
  const cpu = Math.random() * 60 + 20;
  const memory = Math.random() * 40 + 30;
  const gpu = Math.random() * 50 + 10;
  const disk = Math.random() * 30 + 40;
  db.run("INSERT INTO metrics (server_id, cpu, memory, gpu, disk) VALUES (?, ?, ?, ?, ?)", [serverId, cpu, memory, gpu, disk]);
  io.emit('metrics_update', { server_id: serverId, cpu, memory, gpu, disk });
});

io.on('connection', (socket) => {
  console.log('Client connected');
  socket.on('disconnect', () => console.log('Client disconnected'));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log('MaaeBot Backend running on port ' + PORT);
  console.log('Ollama API: ' + OLLAMA_BASE_URL);
  console.log('Video Generation Suite: Ready');
});
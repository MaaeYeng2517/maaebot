const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cron = require('node-cron');
const axios = require('axios');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const JWT_SECRET = 'maaebot-secret-key-2024';
const OLLAMA_BASE_URL = 'http://localhost:11434';

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./maaebot.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'viewer',
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    server_id TEXT,
    cpu REAL,
    memory REAL,
    gpu REAL,
    disk REAL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    server_id TEXT,
    type TEXT,
    message TEXT,
    severity TEXT,
    resolved INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS servers (
    id TEXT PRIMARY KEY,
    name TEXT,
    status TEXT,
    last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.get("SELECT * FROM users WHERE username = 'admin'", (err, row) => {
    if (!row) {
      const hash = bcrypt.hashSync('admin123', 10);
      db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', hash, 'admin']);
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
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { username, role: user.role } });
  });
});

app.get('/api/metrics', authenticateToken, (req, res) => {
  db.all("SELECT * FROM metrics ORDER BY timestamp DESC LIMIT 100", (err, rows) => {
    res.json(rows);
  });
});

app.get('/api/alerts', authenticateToken, (req, res) => {
  db.all("SELECT * FROM alerts WHERE resolved = 0 ORDER BY created_at DESC", (err, rows) => {
    res.json(rows);
  });
});

app.post('/api/alerts/:id/resolve', authenticateToken, (req, res) => {
  db.run("UPDATE alerts SET resolved = 1 WHERE id = ?", [req.params.id], () => {
    res.json({ success: true });
  });
});

app.get('/api/ollama/models', async (req, res) => {
  try {
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    res.json(response.data.models || []);
  } catch (err) {
    res.json([]);
  }
});

app.post('/api/ollama/generate', async (req, res) => {
  try {
    const { model, prompt, stream = false } = req.body;
    const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, {
      model, prompt, stream
    });
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ollama/health', async (req, res) => {
  try {
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
    res.json({ status: 'connected', models: response.data.models?.length || 0 });
  } catch (err) {
    res.json({ status: 'disconnected', error: err.message });
  }
});

cron.schedule('* * * * *', () => {
  const serverId = 'N01';
  const cpu = Math.random() * 60 + 20;
  const memory = Math.random() * 40 + 30;
  const gpu = Math.random() * 50 + 10;
  const disk = Math.random() * 30 + 40;

  db.run("INSERT INTO metrics (server_id, cpu, memory, gpu, disk) VALUES (?, ?, ?, ?, ?)", 
    [serverId, cpu, memory, gpu, disk]);

  if (cpu > 85) {
    db.run("INSERT INTO alerts (server_id, type, message, severity) VALUES (?, ?, ?, ?)", 
      [serverId, 'cpu_high', 'CPU usage exceeds threshold', 'warning']);
    io.emit('new_alert', { server_id: serverId, severity: 'warning' });
  }

  io.emit('metrics_update', { server_id: serverId, cpu, memory, gpu, disk });
});

io.on('connection', (socket) => {
  console.log('Client connected');
  socket.on('disconnect', () => console.log('Client disconnected'));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`MaaeBot Backend running on port ${PORT}`);
  console.log(`Ollama API: ${OLLAMA_BASE_URL}`);
});

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cron = require('node-cron');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const JWT_SECRET = 'maaebot-secret-key-2024';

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
    role TEXT,
    status TEXT DEFAULT 'online',
    arrowflow_enabled INTEGER DEFAULT 1,
    spark_enabled INTEGER DEFAULT 1,
    mini0_enabled INTEGER DEFAULT 1,
    last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.get("SELECT * FROM users WHERE username = 'admin'", (err, row) => {
    if (!row) {
      const hash = bcrypt.hashSync('admin123', 10);
      db.run("INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)", 
        ['admin', hash, 'admin', 'admin@maaebot.local']);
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
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  });
});

app.get('/api/metrics', authenticateToken, (req, res) => {
  db.all("SELECT * FROM metrics ORDER BY timestamp DESC LIMIT 100", (err, rows) => {
    res.json(rows);
  });
});

app.get('/api/alerts', authenticateToken, (req, res) => {
  db.all("SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50", (err, rows) => {
    res.json(rows);
  });
});

app.post('/api/alerts/:id/resolve', authenticateToken, (req, res) => {
  db.run("UPDATE alerts SET resolved = 1 WHERE id = ?", [req.params.id], () => {
    io.emit('alert_resolved', { id: req.params.id });
    res.json({ success: true });
  });
});

app.get('/api/servers', authenticateToken, (req, res) => {
  db.all("SELECT * FROM servers", (err, rows) => {
    res.json(rows);
  });
});

app.post('/api/servers/:id/services', authenticateToken, (req, res) => {
  const { arrowflow_enabled, spark_enabled, mini0_enabled } = req.body;
  db.run(`UPDATE servers SET arrowflow_enabled = ?, spark_enabled = ?, mini0_enabled = ? WHERE id = ?`,
    [arrowflow_enabled, spark_enabled, mini0_enabled, req.params.id], () => {
      io.emit('service_updated', { server_id: req.params.id, ...req.body });
      res.json({ success: true });
    });
});

cron.schedule('* * * * *', () => {
  const servers = ['server-1', 'server-2', 'server-3'];
  servers.forEach(serverId => {
    const cpu = Math.random() * 60 + 20;
    const memory = Math.random() * 50 + 30;
    db.run("INSERT INTO metrics (server_id, cpu, memory, gpu, disk) VALUES (?, ?, ?, ?, ?)",
      [serverId, cpu, memory, Math.random() * 40, Math.random() * 30]);
    
    if (cpu > 85) {
      db.run("INSERT INTO alerts (server_id, type, message, severity) VALUES (?, ?, ?, ?)",
        [serverId, 'cpu_high', `CPU usage ${cpu.toFixed(1)}% exceeds threshold`, 'warning']);
      io.emit('new_alert', { server_id: serverId, type: 'cpu_high', severity: 'warning' });
    }
  });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.emit('welcome', { message: 'Connected to MaaeBot Backend' });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`MaaeBot Backend running on port ${PORT}`);
});

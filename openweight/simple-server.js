const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = 3002;
const JWT_SECRET = 'openweight-secret-key-2024';

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database(path.join(__dirname, 'openweight.db'));

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS weight_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        weight REAL NOT NULL,
        notes TEXT,
        date TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    db.get('SELECT id FROM users WHERE email = ?', ['admin@openweight.com'], (err, row) => {
        if (!row) {
            const hash = bcrypt.hashSync('admin123', 10);
            db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', ['admin', 'admin@openweight.com', hash]);
        }
    });
});

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบ' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token ไม่ถูกต้อง' });
    }
}

app.post('/api/auth/register', (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password || password.length < 6) {
        return res.status(400).json({ error: 'ข้อมูลไม่ครบถ้วน หรือรหัสผ่านสั้นเกินไป' });
    }
    const hash = bcrypt.hashSync(password, 10);
    db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hash], function(err) {
        if (err) {
            return res.status(400).json({ error: 'อีเมลหรือชื่อผู้ใช้นี้มีอยู่แล้ว' });
        }
        const token = jwt.sign({ userId: this.lastID }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: this.lastID, username, email } });
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
        }
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
    });
});

app.get('/api/weight/records', authMiddleware, (req, res) => {
    db.all('SELECT * FROM weight_records WHERE user_id = ? ORDER BY date DESC', [req.userId], (err, rows) => {
        res.json(rows || []);
    });
});

app.post('/api/weight/records', authMiddleware, (req, res) => {
    const { weight, notes } = req.body;
    const date = new Date().toISOString().split('T')[0];
    db.run('INSERT INTO weight_records (user_id, weight, notes, date) VALUES (?, ?, ?, ?)', [req.userId, weight, notes || '', date], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, weight, notes, date });
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/graph', (req, res) => {
    res.sendFile(path.join(__dirname, 'graph.html'));
});

app.get('/graph', (req, res) => {
    res.sendFile(path.join(__dirname, 'graph.html'));
});

app.listen(PORT, () => {
    console.log(`OpenWeight Server running on http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser to use the app`);
});
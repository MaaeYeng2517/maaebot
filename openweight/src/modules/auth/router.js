const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../../config');
const { get, run } = require('../../db');
const authenticate = require('../../middleware/authenticate');
const asyncHandler = require('../../middleware/asyncHandler');

const router = Router();

function issueToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    jwtSecret,
    { expiresIn: '24h' },
  );
}

function publicUser(user) {
  return { id: user.id, username: user.username, email: user.email };
}

router.post('/register', asyncHandler(async (req, res) => {
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'ชื่อผู้ใช้ อีเมล และรหัสผ่านจำเป็นต้องกรอก' });
  }
  if (username.length > 40 || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'ชื่อผู้ใช้หรืออีเมลไม่ถูกต้อง' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'รหัสผ่านต้องมี 8 ถึง 128 ตัวอักษร' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const result = await run(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, passwordHash],
    );
    const user = { id: result.lastID, username, email };
    return res.status(201).json({ token: issueToken(user), user });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้แล้ว' });
    }
    throw err;
  }
}));

router.post('/login', asyncHandler(async (req, res) => {
  const login = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!login || !password) return res.status(400).json({ error: 'กรอกอีเมลและรหัสผ่าน' });

  const user = await get(
    'SELECT id, username, email, password FROM users WHERE lower(email) = lower(?) OR username = ?',
    [login, login],
  );
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
  }

  return res.json({ token: issueToken(user), user: publicUser(user) });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = await get('SELECT id, username, email FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(401).json({ error: 'บัญชีนี้ไม่มีอยู่แล้ว' });
  return res.json({ user });
}));

module.exports = router;

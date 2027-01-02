const { Router } = require('express');
const { all, get, run } = require('../../db');
const authenticate = require('../../middleware/authenticate');
const asyncHandler = require('../../middleware/asyncHandler');

const router = Router();
router.use(authenticate);

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

router.get('/records', asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));
  const offset = Math.max(0, Number.parseInt(req.query.offset, 10) || 0);
  const rows = await all(
    'SELECT id, weight, date, notes, created_at FROM weight_records WHERE user_id = ? ORDER BY date DESC, id DESC LIMIT ? OFFSET ?',
    [req.user.id, limit, offset],
  );
  return res.json(rows);
}));

router.post('/records', asyncHandler(async (req, res) => {
  const weight = Number(req.body.weight);
  const date = req.body.date || new Date().toISOString().slice(0, 10);
  const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';
  if (!Number.isFinite(weight) || weight <= 0 || weight > 500) {
    return res.status(400).json({ error: 'น้ำหนักต้องอยู่ระหว่าง 0 ถึง 500 กก.' });
  }
  if (!validDate(date)) return res.status(400).json({ error: 'วันที่ไม่ถูกต้อง' });
  if (notes.length > 500) return res.status(400).json({ error: 'หมายเหตุต้องไม่เกิน 500 ตัวอักษร' });

  const result = await run(
    'INSERT INTO weight_records (user_id, weight, date, notes) VALUES (?, ?, ?, ?)',
    [req.user.id, weight, date, notes],
  );
  const record = await get(
    'SELECT id, weight, date, notes, created_at FROM weight_records WHERE id = ? AND user_id = ?',
    [result.lastID, req.user.id],
  );
  return res.status(201).json(record);
}));

router.delete('/records/:id', asyncHandler(async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'รหัสรายการไม่ถูกต้อง' });
  const result = await run('DELETE FROM weight_records WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!result.changes) return res.status(404).json({ error: 'ไม่พบรายการน้ำหนัก' });
  return res.status(204).end();
}));

module.exports = router;

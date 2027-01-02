const { Router } = require('express');
const { all, run } = require('../../db');
const authenticate = require('../../middleware/authenticate');
const asyncHandler = require('../../middleware/asyncHandler');

const router = Router();
router.use(authenticate);

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

router.get('/goals', asyncHandler(async (req, res) => {
  const goals = await all(
    'SELECT id, target_weight, start_weight, start_date, target_date, is_active, created_at FROM weight_goals WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
    [req.user.id],
  );
  return res.json(goals);
}));

router.post('/goals', asyncHandler(async (req, res) => {
  const targetWeight = Number(req.body.target_weight);
  const startWeight = Number(req.body.start_weight);
  const startDate = req.body.start_date;
  const targetDate = req.body.target_date;
  if (![targetWeight, startWeight].every((weight) => Number.isFinite(weight) && weight > 0 && weight <= 500)) {
    return res.status(400).json({ error: 'น้ำหนักเริ่มต้นและน้ำหนักเป้าหมายต้องอยู่ระหว่าง 0 ถึง 500 กก.' });
  }
  if (!validDate(startDate) || !validDate(targetDate) || targetDate < startDate) {
    return res.status(400).json({ error: 'ช่วงวันที่เป้าหมายไม่ถูกต้อง' });
  }

  await run('BEGIN IMMEDIATE');
  try {
    await run('UPDATE weight_goals SET is_active = 0 WHERE user_id = ?', [req.user.id]);
    const result = await run(
      'INSERT INTO weight_goals (user_id, target_weight, start_weight, start_date, target_date, is_active) VALUES (?, ?, ?, ?, ?, 1)',
      [req.user.id, targetWeight, startWeight, startDate, targetDate],
    );
    const [goal] = await all(
      'SELECT id, target_weight, start_weight, start_date, target_date, is_active, created_at FROM weight_goals WHERE id = ? AND user_id = ?',
      [result.lastID, req.user.id],
    );
    await run('COMMIT');
    return res.status(201).json(goal);
  } catch (err) {
    await run('ROLLBACK').catch(() => {});
    throw err;
  }
}));

module.exports = router;

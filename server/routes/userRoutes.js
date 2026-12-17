import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

async function getSaved(userId) {
  const [rows] = await pool.query('SELECT recipe_id FROM saved WHERE user_id = ?', [userId]);
  return rows.map((r) => r.recipe_id);
}

router.get('/saved', async (req, res) => {
  res.json(await getSaved(req.user.id));
});

router.post('/saved/:recipeId', async (req, res) => {
  const recipeId = Number(req.params.recipeId);
  const userId = req.user.id;

  const [rows] = await pool.query('SELECT 1 FROM saved WHERE user_id = ? AND recipe_id = ?', [
    userId,
    recipeId,
  ]);

  if (rows.length) {
    await pool.query('DELETE FROM saved WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  } else {
    await pool.query('INSERT INTO saved (user_id, recipe_id) VALUES (?, ?)', [userId, recipeId]);
  }

  res.json(await getSaved(userId));
});

async function getRatings(userId) {
  const [rows] = await pool.query('SELECT recipe_id, score FROM ratings WHERE user_id = ?', [
    userId,
  ]);
  return Object.fromEntries(rows.map((r) => [r.recipe_id, r.score]));
}

router.get('/ratings', async (req, res) => {
  res.json(await getRatings(req.user.id));
});

router.post('/ratings', async (req, res) => {
  const recipeId = Number(req.body.recipeId);
  const score = Number(req.body.value);

  if (!Number.isInteger(recipeId) || !Number.isInteger(score) || score < 1 || score > 5)
    return res.status(400).json({ message: 'Оцінка має бути від 1 до 5' });

  await pool.query(
    `INSERT INTO ratings (user_id, recipe_id, score) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE score = ?`,
    [req.user.id, recipeId, score, score]
  );

  res.json(await getRatings(req.user.id));
});

export default router;

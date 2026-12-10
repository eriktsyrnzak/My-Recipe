import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { JWT_SECRET, requireAuth } from '../auth.js';

const router = Router();
const emailRe = /^\S+@\S+\.\S+$/;

const makeToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({ email: u.email, nickname: u.nickname, age: u.age });

router.post('/register', async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const nickname = req.body.nickname?.trim();
  const age = Number(req.body.age);
  const { password } = req.body;

  if (!nickname || nickname.length < 2 || nickname.length > 30)
    return res.status(400).json({ message: 'Нікнейм від 2 до 30 символів' });
  if (!Number.isInteger(age) || age < 1 || age > 120)
    return res.status(400).json({ message: 'Вкажіть вік від 1 до 120' });
  if (!email || !emailRe.test(email)) return res.status(400).json({ message: 'Невірний email' });
  if (!password || password.length < 4)
    return res.status(400).json({ message: 'Пароль мінімум 4 символи' });

  const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length) return res.status(409).json({ message: 'Такий користувач уже існує' });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (email, nickname, age, password_hash) VALUES (?, ?, ?, ?)',
    [email, nickname, age, hash]
  );

  const user = { id: result.insertId, email, nickname, age };
  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const { password } = req.body;

  if (!email || !password) return res.status(400).json({ message: 'Введіть email і пароль' });

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ message: 'Невірний email або пароль' });

  res.json({ token: makeToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Користувача не знайдено' });
  res.json(publicUser(rows[0]));
});

export default router;

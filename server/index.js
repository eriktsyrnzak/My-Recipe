import process from 'node:process';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api', userRoutes);

app.use((req, res) => res.status(404).json({ message: 'Маршрут не знайдено' }));

app.use((err, req, res) => {
  console.error(err);
  res.status(500).json({ message: `Помилка сервера: ${err.message}` });
});

app.listen(PORT, () => console.log(`Сервер: http://localhost:${PORT}/api`));

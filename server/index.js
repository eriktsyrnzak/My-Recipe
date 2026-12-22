import process from 'node:process';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors(process.env.CLIENT_URL ? { origin: process.env.CLIENT_URL.split(',') } : {}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api', userRoutes);

app.use((req, res) => res.status(404).json({ message: 'Маршрут не знайдено' }));

app.use((err, req, res) => {
  console.error(err);
  res.status(500).json({ message: `Помилка сервера: ${err.message}` });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Сервер: http://localhost:${PORT}/api`));
}

export default app;

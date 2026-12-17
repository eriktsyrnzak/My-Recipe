import { Router } from 'express';
import { recipes } from '../data/recipes.js';

const router = Router();

router.get('/', (req, res) => {
  const { category, search } = req.query;
  let list = recipes;

  if (category) list = list.filter((r) => r.categories?.includes(category));

  if (search) {
    const q = String(search).trim().toLowerCase();
    list = list.filter((r) =>
      String(r.title ?? r.name ?? '')
        .toLowerCase()
        .includes(q)
    );
  }

  res.json(list);
});

router.get('/:id', (req, res) => {
  const recipe = recipes.find((r) => String(r.id) === req.params.id);
  if (!recipe) return res.status(404).json({ message: 'Рецепт не знайдено' });
  res.json(recipe);
});

export default router;

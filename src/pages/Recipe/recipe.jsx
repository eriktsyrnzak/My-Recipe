import { Link, useParams } from 'react-router';
import Rating from '../../components/rating/rating.jsx';
import UserRating from '../../components/userRating/userRating.jsx';
import { recipes } from '../../data/recipes.js';
import { useAuth } from '../../context/useAuth.js';
import styles from './recipe.module.css';

const ingredients = [
  'Борошно — 200 г',
  'Молоко — 400 мл',
  'Яйця — 2 шт.',
  'Цукор — 2 ст. л.',
  'Олія — 2 ст. л.',
];
const steps = [
  'Змішайте яйця з цукром і молоком.',
  'Поступово додайте борошно та олію, розмішайте до гладкості.',
  'Дайте тісту постояти 15 хвилин.',
  'Смажте на розігрітій сковороді з двох боків.',
];

export default function Recipe() {
  const { id } = useParams();
  const { savedIds, toggleSave, myRatings, rate } = useAuth();
  const recipe = recipes.find((r) => String(r.id) === id);

  if (!recipe) {
    return (
      <section className={styles.page}>
        <h1>Рецепт не знайдено</h1>
        <Link to="/catalog" className={styles.back}>
          До списку рецептів
        </Link>
      </section>
    );
  }

  const isSaved = savedIds.includes(recipe.id);

  return (
    <section className={styles.page}>
      <Link to="/catalog" className={styles.back}>
        ← До списку рецептів
      </Link>

      <div className={styles.top}>
        <div className={styles.image} style={{ background: recipe.color }} />
        <div>
          <h1 className={styles.title}>{recipe.title}</h1>
          <Rating value={recipe.rating} />

          <div className={styles.rate}>
            <span className={styles.rateLabel}>Ваша оцінка:</span>
            <UserRating
              value={myRatings[recipe.id] ?? 0}
              onChange={(value) => rate(recipe.id, value)}
            />
          </div>

          <button
            type="button"
            className={isSaved ? `${styles.save} ${styles.saved}` : styles.save}
            onClick={() => toggleSave(recipe.id)}
          >
            {isSaved ? 'Збережено' : 'Зберегти'}
          </button>

          <h2 className={styles.h2}>Інгредієнти</h2>
          <ul className={styles.list}>
            {ingredients.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className={styles.h2}>Приготування</h2>
      <ol className={styles.steps}>
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  );
}

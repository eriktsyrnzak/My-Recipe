import { Link } from 'react-router';
import RecipeCard from '../../components/recipeCard/recipeCard.jsx';
import { recipes } from '../../data/recipes.js';
import { useAuth } from '../../context/useAuth.js';
import styles from './saved.module.css';

export default function Saved() {
  const { savedIds } = useAuth();
  const list = recipes.filter((r) => savedIds.includes(r.id));

  return (
    <section className={styles.page}>
      <h1 className={styles.heading}>Збережені рецепти</h1>

      {list.length ? (
        <div className={styles.grid}>
          {list.map((r) => (
            <RecipeCard key={r.id} {...r} />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>
          Ви ще нічого не зберегли. Натисніть закладку на картці рецепта в{' '}
          <Link to="/catalog" className={styles.link}>
            каталозі
          </Link>
          .
        </p>
      )}
    </section>
  );
}

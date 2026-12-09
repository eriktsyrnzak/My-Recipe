import { useSearchParams } from 'react-router';
import { useFetch } from '../../hooks/Fetch.js';
import RecipeCard from '../../components/recipeCard/recipeCard.jsx';
import styles from './catalog.module.css';

export default function Catalog() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');
  const { data: recipes, loading, error } = useFetch('/recipes');

  if (loading) return <p className={styles.empty}>Завантаження...</p>;
  if (error) return <p className={styles.empty}>Помилка: {error}</p>;

  const list = category ? recipes.filter((r) => r.categories.includes(category)) : recipes;

  return (
    <section className={styles.page}>
      <h1 className={styles.heading}>{category ?? 'Усі рецепти'}</h1>

      {list.length ? (
        <div className={styles.grid}>
          {list.map((r) => (
            <RecipeCard key={r.id} {...r} />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>У цій категорії поки немає рецептів.</p>
      )}
    </section>
  );
}

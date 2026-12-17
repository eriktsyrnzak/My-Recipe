import { Link, useLocation, useNavigate } from 'react-router';
import Rating from '../rating/rating.jsx';
import { useAuth } from '../../context/useAuth.js';
import styles from './recipeCard.module.css';

export default function RecipeCard({ id, title, rating, color }) {
  const { user, savedIds, toggleSave } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isSaved = savedIds.includes(id);

  const handleSave = () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    toggleSave(id);
  };

  return (
    <article className={styles.card}>
      <Link
        to={`/recipe/${id}`}
        className={styles.imageBox}
        style={{ background: color }}
        aria-label={title}
      />
      <div className={styles.caption}>
        <div>
          <h3 className={styles.title}>{title}</h3>
          <Rating value={rating} />
        </div>
        <button
          type="button"
          className={styles.bookmark}
          onClick={handleSave}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Прибрати зі збережених' : 'Зберегти рецепт'}
        >
          <svg
            viewBox="0 0 16 22"
            width="16"
            height="22"
            fill={isSaved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M1 1h14v20l-7-5-7 5z" />
          </svg>
        </button>
      </div>
    </article>
  );
}

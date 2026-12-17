import styles from './userRating.module.css';

export default function UserRating({ value = 0, onChange }) {
  return (
    <span className={styles.wrap} role="group" aria-label="Ваша оцінка">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? `${styles.star} ${styles.on}` : styles.star}
          onClick={() => onChange(n)}
          aria-label={`Оцінка ${n}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}

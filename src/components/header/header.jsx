import { Link, NavLink, useNavigate } from 'react-router';
import { categories } from '../../data/recipes.js';
import { useAuth } from '../../context/useAuth.js';
import styles from './header.module.css';

const navClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>
        <span className={styles.logoMy}>My</span>Recipe
      </Link>

      <nav className={styles.nav}>
        <NavLink to="/" end className={navClass}>
          Головна
        </NavLink>
        <NavLink to="/catalog" className={navClass}>
          Рецепти
        </NavLink>

        <div className={styles.dropdown}>
          <span className={styles.link} tabIndex={0}>
            Категорія
          </span>
          <ul className={styles.menu}>
            <li>
              <Link to="/catalog" className={styles.menuItem}>
                Усі рецепти
              </Link>
            </li>
            {categories.map((name) => (
              <li key={name}>
                <Link
                  to={`/catalog?category=${encodeURIComponent(name)}`}
                  className={styles.menuItem}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <NavLink to="/about" className={navClass}>
          Про нас
        </NavLink>
      </nav>

      {user ? (
        <div className={styles.account}>
          <button type="button" className={styles.avatar} aria-label="Акаунт">
            {user.email[0].toUpperCase()}
          </button>
          <ul className={styles.accountMenu}>
            <li className={styles.accountEmail}>{user.email}</li>
            <li>
              <Link to="/saved" className={styles.menuItem}>
                Збережені
              </Link>
            </li>
            <li>
              <button type="button" className={styles.menuButton} onClick={handleLogout}>
                Вийти
              </button>
            </li>
          </ul>
        </div>
      ) : (
        <Link to="/login" className={styles.auth}>
          Вхід/Реєстрація
        </Link>
      )}
    </header>
  );
}

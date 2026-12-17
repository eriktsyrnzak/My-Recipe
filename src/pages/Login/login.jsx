import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../context/useAuth.js';
import { usePost } from '../../hooks/Post.js';
import styles from './login.module.css';

export default function Login() {
  const { login } = useAuth();
  const { mutate, loading, error } = usePost('/auth/login');
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user, token } = await mutate({ email, password });
      localStorage.setItem('token', token);
      login(user);
      navigate(location.state?.from ?? '/', { replace: true });
    } catch {
      // Помилка вже оброблена у хуку usePost (стан error)
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.panel} onSubmit={handleSubmit}>
        <h1 className={styles.title}>Login</h1>

        {location.state?.from && <p className={styles.notice}>Увійдіть, щоб переглядати рецепти</p>}

        <input
          className={styles.input}
          type="email"
          placeholder="Email..."
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className={styles.field}>
          <input
            className={styles.input}
            type="password"
            placeholder="Password"
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className={styles.small}>Forget password?</span>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? 'Вхід...' : 'Sign In'}
          </button>
          <Link to="/register" className={styles.small}>
            register
          </Link>
        </div>

        <Link to="/" className={styles.back}>
          На головну
        </Link>
      </form>
    </div>
  );
}

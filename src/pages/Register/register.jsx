import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../context/useAuth.js';
import { usePost } from '../../hooks/Post.js';
import styles from './register.module.css';

export default function Register() {
  const { login } = useAuth();
  const { mutate, loading, error } = usePost('/auth/register');
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (nickname.trim().length < 2) {
      setFormError('Нікнейм мінімум 2 символи');
      return;
    }
    if (!Number.isInteger(Number(age)) || Number(age) < 1 || Number(age) > 120) {
      setFormError('Вкажіть вік від 1 до 120');
      return;
    }
    if (password.length < 4) {
      setFormError('Пароль мінімум 4 символи');
      return;
    }
    if (password !== confirm) {
      setFormError('Паролі не збігаються');
      return;
    }

    try {
      const { user, token } = await mutate({
        email,
        nickname: nickname.trim(),
        age: Number(age),
        password,
      });
      localStorage.setItem('token', token);
      login(user);
      navigate('/', { replace: true });
    } catch {
      // Помилка вже оброблена у хуку usePost (стан error)
    }
  };

  const message = formError || error;
  const alreadyExists = !formError && error?.includes('існує');

  return (
    <div className={styles.page}>
      <form className={styles.panel} onSubmit={handleSubmit}>
        <h1 className={styles.title}>Реєстрація</h1>

        <input
          className={styles.input}
          type="text"
          placeholder="Нікнейм"
          aria-label="Нікнейм"
          maxLength={30}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          required
        />

        <input
          className={styles.input}
          type="number"
          placeholder="Вік"
          aria-label="Вік"
          min={1}
          max={120}
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
        />

        <input
          className={styles.input}
          type="email"
          placeholder="Email..."
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className={styles.input}
          type="password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <input
          className={styles.input}
          type="password"
          placeholder="Repeat password"
          aria-label="Repeat password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />

        {message && <p className={styles.error}>{message}</p>}

        {alreadyExists && (
          <p className={styles.small}>
            <Link to="/login">Увійти з цим email</Link>
          </p>
        )}

        <div className={styles.actions}>
          <button type="submit" className={styles.button} disabled={loading}>
            {loading ? 'Реєстрація...' : 'Sign Up'}
          </button>
          <Link to="/login" className={styles.small}>
            Вже є акаунт? Увійти
          </Link>
        </div>

        <Link to="/" className={styles.back}>
          На головну
        </Link>
      </form>
    </div>
  );
}

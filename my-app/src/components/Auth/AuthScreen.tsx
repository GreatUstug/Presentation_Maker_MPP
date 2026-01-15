import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser, clearError } from '../../store/slices/authSlice';
import styles from './AuthScreen.module.css';
import type { RootState } from '../../store/';
import ThemeToggleAuth from './ThemeToggleAuth';

const AuthScreen: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  // Редирект при успешной авторизации
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    dispatch(clearError());

    if (isLogin) {
      await dispatch(loginUser({
        email: formData.email,
        password: formData.password
      }) as any);
    } else {
      await dispatch(registerUser({
        email: formData.email,
        password: formData.password,
        name: formData.name
      }) as any);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    dispatch(clearError());
    setFormData({ email: '', password: '', name: '' });
  };

  // Показываем загрузку при процессе аутентификации
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.authCard}>
          <div className={styles.logo}>
            <h1>.M. .P. .M.</h1>
          </div>
          <h2 className={styles.title}>Загрузка...</h2>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid #e9ecef',
              borderTop: '3px solid #8a85ff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto'
            }}></div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ThemeToggleAuth />

      <div className={styles.authCard}>
        <div className={styles.logo}>
          <h1>.M. .P. .M.</h1>
        </div>

        <h2 className={styles.title}>
          {isLogin ? 'Вход в аккаунт' : 'Создание аккаунта'}
        </h2>

        {error && (
          <div className={styles.error}>{error}</div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Ваше имя"
              value={formData.name}
              onChange={handleChange}
              required={!isLogin}
              className={styles.input}
              disabled={loading}
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            className={styles.input}
            disabled={loading}
          />

          <input
            type="password"
            name="password"
            placeholder="Пароль"
            value={formData.password}
            onChange={handleChange}
            required
            className={styles.input}
            disabled={loading}
            minLength={8}
          />

          <button
            type="submit"
            disabled={loading || !formData.email || !formData.password}
            className={styles.submitButton}
          >
            {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Создать аккаунт')}
          </button>
        </form>

        <div className={styles.switchSection}>
          <button
            onClick={switchMode}
            className={styles.switchButton}
            disabled={loading}
          >
            {isLogin ? 'Нет аккаунта? Создать' : 'Уже есть аккаунт? Войти'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
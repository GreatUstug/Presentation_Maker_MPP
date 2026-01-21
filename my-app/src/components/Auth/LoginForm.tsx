import React, { useEffect, useState } from "react";
import { useTranslation } from "../../hooks/theme/useTranslation.tsx"; // Добавить
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { clearError, loginUser } from "../../store/slices/authSlice";
import styles from "./AuthScreen.module.css";

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const { t } = useTranslation(); // Добавить
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  useEffect(() => {
    if (error) {
      dispatch(clearError());
    }
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      return;
    }

    try {
      await dispatch(loginUser({
        email: formData.email,
        password: formData.password
      })).unwrap();
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className={styles.authForm}>
      <h2>{t("auth.title")}</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="email">{t("auth.email")}</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder={t("auth.emailPlaceholder")} /* Добавить перевод */
            disabled={loading}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="password">{t("auth.password")}</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder={t("auth.passwordPlaceholder")} /* Добавить перевод */
            disabled={loading}
            minLength={8}
          />
        </div>

        {error && <div
          className={styles.error}>{error === "Invalid credentials" ? t("auth.errors.invalidCredentials") : t("auth.errors.generic")}</div>}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={loading || !formData.email || !formData.password}
        >
          {loading ? t("app.loading") : t("auth.login")}
        </button>
      </form>

      <div className={styles.switchForm}>
        <p>{t("auth.noAccountQuestion")} </p> /* Добавить перевод */
        <button
          type="button"
          className={styles.switchButton}
          onClick={onSwitchToRegister}
          disabled={loading}
        >
          {t("auth.registerButton")}
        </button>
      </div>
    </div>
  );
};

export default LoginForm;
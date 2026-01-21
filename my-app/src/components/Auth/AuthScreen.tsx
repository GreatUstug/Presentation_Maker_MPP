// components/Auth/AuthScreen.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearError, loginUser, registerUser } from "../../store/slices/authSlice";
import { useTranslation } from "../../hooks/theme/useTranslation.tsx";
import styles from "./AuthScreen.module.css";
import type { RootState } from "../../store/";
import ThemeToggleAuth from "./ThemeToggleAuth";
import LanguageSelector from "../LanguageSelector/LanguageSelector";

const AuthScreen: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: ""
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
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
    setFormData({ email: "", password: "", name: "" });
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.authCard}>
          <div className={styles.logo}>
            <h1>.M. .P. .M.</h1>
          </div>
          <h2 className={styles.title}>{t("app.loading")}</h2>
          <div style={{ textAlign: "center", padding: "20px" }}>
            <div style={{
              width: "40px",
              height: "40px",
              border: "3px solid var(--border-color)",
              borderTop: "3px solid var(--primary-color)",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto"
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
      {/* Панель управления языком и темой - РЯДОМ */}
      <div className={styles.authControls}>
        <div className={styles.controlsWrapper}>
          <LanguageSelector variant="compact" />
          <ThemeToggleAuth />
        </div>
      </div>

      <div className={styles.authCard}>
        <div className={styles.logo}>
          <h1>.M. .P. .M.</h1>
        </div>

        <h2 className={styles.title}>
          {isLogin ? t("auth.title") : t("auth.register")}
        </h2>

        {error && (
          <div className={styles.error}>
            {error === "Invalid credentials" ? t("auth.errors.invalidCredentials") :
              error === "User already exists" ? t("auth.errors.userExists") :
                t("auth.errors.generic")}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder={t("auth.namePlaceholder")}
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
            placeholder={t("auth.emailPlaceholder")}
            value={formData.email}
            onChange={handleChange}
            required
            className={styles.input}
            disabled={loading}
          />

          <input
            type="password"
            name="password"
            placeholder={isLogin ? t("auth.passwordPlaceholder") : t("auth.passwordCreatePlaceholder")}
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
            {loading ? t("app.loading") : (isLogin ? t("auth.login") : t("auth.registerButton"))}
          </button>
        </form>

        <div className={styles.switchSection}>
          <button
            onClick={switchMode}
            className={styles.switchButton}
            disabled={loading}
          >
            {isLogin ? t("auth.noAccount") : t("auth.hasAccount")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
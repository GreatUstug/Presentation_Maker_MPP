import React, { useEffect, useState } from "react";
import { useTranslation } from "../../hooks/theme/useTranslation.tsx"; // Добавить
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { clearError, registerUser } from "../../store/slices/authSlice";
import styles from "./AuthScreen.module.css";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const { t } = useTranslation(); // Добавить
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (error) {
      dispatch(clearError());
    }
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setValidationError(t("auth.validation.passwordsMatch"));
      return;
    }

    if (formData.password.length < 8) {
      setValidationError(t("auth.validation.passwordMinLength"));
      return;
    }

    if (!formData.name || !formData.email || !formData.password) {
      setValidationError(t("auth.validation.allFieldsRequired")); /* Добавить перевод */
      return;
    }

    setValidationError("");

    try {
      await dispatch(registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password
      })).unwrap();
    } catch (error) {
      console.error("Registration error:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    if (validationError) {
      setValidationError("");
    }
  };

  const isFormValid = formData.name &&
    formData.email &&
    formData.password &&
    formData.confirmPassword &&
    formData.password === formData.confirmPassword &&
    formData.password.length >= 8;

  return (
    <div className={styles.authForm}>
      <h2>{t("auth.register")}</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="name">{t("auth.name")}</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder={t("auth.namePlaceholder")} /* Добавить перевод */
            disabled={loading}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="email">{t("auth.email")}</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder={t("auth.emailPlaceholder")}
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
            placeholder={t("auth.passwordCreatePlaceholder")} /* Добавить перевод */
            disabled={loading}
            minLength={8}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="confirmPassword">{t("auth.confirmPassword")}</label> /* Добавить перевод */
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            placeholder={t("auth.confirmPasswordPlaceholder")} /* Добавить перевод */
            disabled={loading}
            minLength={8}
          />
        </div>

        {validationError && <div className={styles.error}>{validationError}</div>}
        {error && <div
          className={styles.error}>{error === "User already exists" ? t("auth.errors.userExists") : t("auth.errors.generic")}</div>}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={loading || !isFormValid}
        >
          {loading ? t("app.loading") : t("auth.registerButton")}
        </button>
      </form>

      <div className={styles.switchForm}>
        <p>{t("auth.hasAccountQuestion")} </p> /* Добавить перевод */
        <button
          type="button"
          className={styles.switchButton}
          onClick={onSwitchToLogin}
          disabled={loading}
        >
          {t("auth.login")}
        </button>
      </div>
    </div>
  );
};

export default RegisterForm;
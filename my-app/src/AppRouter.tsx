// AppRouter.tsx
import React from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import { store } from "./store/";
import App from "./App.tsx";
import PlayerScreen from "./components/PlayerScreen/PlayerScreen";
import AuthScreen from "./components/Auth/AuthScreen";
import PresentationList from "./components/PresentationList/PresentationList";
import Header from "./components/Header/Header";
import { useTranslation } from "./hooks/theme/useTranslation.tsx";
import "./components/styles/global.css";

// Компонент для применения темы
import { useTheme } from "./hooks/theme/useTheme";

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  useTheme(); // Этот хук теперь включает применение темы к DOM
  return <>{children}</>;
};

// Защищенные маршруты
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const authState = useSelector((state: any) => state.auth);
  return authState.isAuthenticated ? <>{children}</> : <Navigate to="/auth" replace />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const authState = useSelector((state: any) => state.auth);
  return authState.isAuthenticated ? <Navigate to="/presentations" replace /> : <>{children}</>;
};

// Компонент-обертка для списка презентаций с Header
const PresentationListPage = () => {
  const authState = useSelector((state: any) => state.auth);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleTitleChange = () => {
    // Не используется на этой странице
  };

  const handleLogout = async () => {
    navigate("/auth");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Header
        title={t("presentations.myPresentations")}
        onTitleChange={handleTitleChange}
        user={authState.user}
        onLogout={handleLogout}
        loading={authState.loading}
        isSaving={false}
        isPresentationSelector={true}
      />
      <PresentationList />
    </div>
  );
};

function AppRouter() {
  return (
    <BrowserRouter>
      <Provider store={store}>
        <ThemeProvider>
          <Routes>
            <Route path="/auth" element={<PublicRoute><AuthScreen /></PublicRoute>} />
            <Route path="/" element={<ProtectedRoute><PresentationListPage /></ProtectedRoute>} />
            <Route path="/presentations" element={<ProtectedRoute><PresentationListPage /></ProtectedRoute>} />
            <Route path="/editor/:presentationId?" element={<ProtectedRoute><App /></ProtectedRoute>} />
            <Route path="/player/:presentationId?" element={<ProtectedRoute><PlayerScreen /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ThemeProvider>
      </Provider>
    </BrowserRouter>
  );
}

export default AppRouter;
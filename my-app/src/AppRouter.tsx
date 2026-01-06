import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from './store/';
import { getCurrentUser } from './store/slices/authSlice';
import App from './App.tsx';
import PlayerScreen from './components/PlayerScreen/PlayerScreen';
import AuthScreen from './components/Auth/AuthScreen';

// Компонент для инициализации аутентификации
const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const authState = useSelector((state: any) => state.auth);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('🚀 Инициализация аутентификации...');
      try {
        await dispatch(getCurrentUser() as any);
      } catch (error) {
        console.log('Пользователь не авторизован, требуется вход');
      } finally {
        setIsReady(true);
      }
    };

    if (!authState.isInitialized) {
      initializeAuth();
    } else {
      setIsReady(true);
    }
  }, [dispatch, authState.isInitialized]);

  if (!isReady) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '3px solid #e9ecef',
          borderTop: '3px solid #a8d8ea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}></div>
        <p>Инициализация приложения...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return <>{children}</>;
};

// Защищенный маршрут
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const authState = useSelector((state: any) => state.auth);

  if (!authState.isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

// Публичный маршрут
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const authState = useSelector((state: any) => state.auth);

  if (authState.isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function AppRouter() {
  return (
    <BrowserRouter>
      <Provider store={store}>
        <AuthInitializer>
          <Routes>
            {/* Публичный маршрут для авторизации */}
            <Route
              path="/auth"
              element={
                <PublicRoute>
                  <AuthScreen />
                </PublicRoute>
              }
            />

            {/* Защищенные маршруты */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <App />
                </ProtectedRoute>
              }
            />

            <Route
              path="/editor"
              element={
                <ProtectedRoute>
                  <App />
                </ProtectedRoute>
              }
            />

            <Route
              path="/player/:presentationId?"
              element={
                <ProtectedRoute>
                  <PlayerScreen />
                </ProtectedRoute>
              }
            />

            {/* Редирект по умолчанию */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthInitializer>
      </Provider>
    </BrowserRouter>
  );
}

export default AppRouter;
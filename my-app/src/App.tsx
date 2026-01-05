// App.tsx - ИСПРАВЛЕННЫЙ И ИНТЕГРИРОВАННЫЙ
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store/';
import Header from './components/Header/Header';
import ToolBar from './components/ToolBar/ToolBar';
import BodyPresentationMaker from './components/BodyPresentationMaker/BodyPresentationMaker';
import BackgroundEditorModal from './components/BackgroundEditorModal/BackgroundEditorModal';
import PlayerScreen from './components/PlayerScreen/PlayerScreen';
import AuthScreen from './components/Auth/AuthScreen';
import { usePresentation } from './hooks/usePresentation';
import { useModal } from './hooks/useModal';
import type { ToolAction } from './components/ToolBar/ToolBar';
import type { BackgroundData } from './components/BackgroundEditorModal/BackgroundEditorModal';
import { getCurrentUser, logoutUser } from './store/slices/authSlice';
import { appwriteService } from './services/appwriteService';
import type { RootState } from './store/';

function PresentationEditor() {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading: authLoading, isInitialized } = useSelector((state: RootState) => state.auth);
  const [isSaving, setIsSaving] = useState(false);
  const [appwriteReady, setAppwriteReady] = useState(false);
  const [connectionCheck, setConnectionCheck] = useState<{
    success: boolean;
    error?: string;
    missingAttributes?: string[]
  } | null>(null);

  const initializedRef = useRef(false);
  const authCheckedRef = useRef(false);

  const {
    presentation,
    handleTitleChange,
    handleAction,
    clearAllSelections,
    scheduleSave,
    savePresentation,
    resetPresentationState,
    handleUndo,
    handleRedo,
    handleApplyBackground,
    handleAddImage,
  } = usePresentation();

  const backgroundModal = useModal();
  const playerModal = useModal();

  // Проверка аутентификации и подключения к Appwrite
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const initializeApp = async () => {
      console.log('Инициализация приложения...');

      try {
        await dispatch(getCurrentUser());
        console.log('Проверка подключения к Appwrite...');
        const result = await appwriteService.checkConnection();
        setConnectionCheck(result);

        if (result.success) {
          setAppwriteReady(true);
          console.log('✓ Appwrite готов к работе');
        } else {
          console.error('❌ Ошибка инициализации Appwrite:', result.error);
        }
      } catch (error) {
        console.error('Ошибка инициализации:', error);
      } finally {
        authCheckedRef.current = true;
      }
    };

    initializeApp();
  }, [dispatch]);

  // Автоматическое сохранение
  useEffect(() => {
    if (appwriteReady && isAuthenticated && presentation.slides.length > 0) {
      scheduleSave();
    }
  }, [presentation, scheduleSave, appwriteReady, isAuthenticated]);

  const handleToolbarAction = useCallback((action: ToolAction) => {
    if (!isAuthenticated) {
      alert('Для выполнения этого действия необходимо войти в систему');
      return;
    }

    if (!appwriteReady) {
      alert('Appwrite не готов. Проверьте подключение.');
      return;
    }

    switch (action) {
      case "editBackground":
        backgroundModal.open();
        break;
      case "safe":
        setIsSaving(true);
        savePresentation().finally(() => {
          setTimeout(() => setIsSaving(false), 1000);
        });
        break;
      case "undo":
        handleUndo();
        break;
      case "redo":
        handleRedo();
        break;
      case "addImage":
        handleAddImage();
        break;
      case "settings":
        alert('Настройки будут доступны в будущих версиях');
        break;
      case "playPresentation":
        if (presentation.slides.length === 0) {
          alert('Добавьте хотя бы один слайд для запуска презентации');
          return;
        }
        playerModal.open();
        break;
      default:
        handleAction(action);
    }
  }, [
    isAuthenticated,
    appwriteReady,
    backgroundModal,
    playerModal,
    savePresentation,
    handleAction,
    handleUndo,
    handleRedo,
    handleAddImage,
    presentation.slides.length,
  ]);

  const handleBackgroundApply = useCallback((newBackgroundData: BackgroundData) => {
    let background: any = null;

    switch (newBackgroundData.type) {
      case 'color':
        background = { type: 'color', value: newBackgroundData.value };
        break;
      case 'image':
        background = {
          type: 'image',
          url: newBackgroundData.url!,
          source: 'external'
        };
        break;
      case 'gradient':
        background = {
          type: 'gradient',
          colors: newBackgroundData.colors!,
          direction: newBackgroundData.direction!
        };
        break;
      case 'clear':
        background = null;
        break;
    }

    handleApplyBackground(background);
    backgroundModal.close();
  }, [backgroundModal, handleApplyBackground]);

  const handleLogout = useCallback(async () => {
    try {
      setIsSaving(true);
      await savePresentation();
    } catch (error) {
      console.error('Error saving before logout:', error);
    } finally {
      try {
        appwriteService.setLoggingOut(true);
        dispatch(logoutUser());
        resetPresentationState();
        setTimeout(() => {
          appwriteService.setLoggingOut(false);
        }, 1000);
      } catch (error) {
        console.error('Error during logout:', error);
      } finally {
        setIsSaving(false);
      }
    }
  }, [dispatch, savePresentation, resetPresentationState]);

  // Экран загрузки/ошибки
  if (!isInitialized || !authCheckedRef.current) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        padding: '20px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
        color: '#495057'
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
        <h2>Загрузка редактора презентаций...</h2>
        <p>Проверка аутентификации и подключения</p>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  if (!appwriteReady) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        textAlign: 'center',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
        color: '#495057'
      }}>
        <h2>Проблема с подключением</h2>
        {connectionCheck && !connectionCheck.success && (
          <>
            <div style={{
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #e9ecef',
              borderRadius: '12px',
              margin: '20px 0',
              maxWidth: '500px',
              textAlign: 'left'
            }}>
              <h3 style={{ marginTop: 0, color: '#d63031' }}>Ошибка подключения</h3>
              <p>{connectionCheck.error}</p>
              {connectionCheck.missingAttributes && connectionCheck.missingAttributes.length > 0 && (
                <>
                  <p><strong>Отсутствуют атрибуты:</strong></p>
                  <ul>
                    {connectionCheck.missingAttributes.map(attr => (
                      <li key={attr}><code>{attr}</code></li>
                    ))}
                  </ul>
                </>
              )}
              <button
                onClick={() => window.location.reload()}
                style={{
                  padding: '10px 20px',
                  background: '#a8d8ea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  marginTop: '15px'
                }}
              >
                Обновить страницу
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Основной интерфейс редактора */}
      <div onClick={clearAllSelections}>
        <Header
          title={presentation.title}
          onTitleChange={handleTitleChange}
          user={user}
          onLogout={handleLogout}
          loading={authLoading}
          isSaving={isSaving}
        />
        <ToolBar
          onAction={handleToolbarAction}
          canUndo={presentation.history.past.length > 0}
          canRedo={presentation.history.future.length > 0}
        />

        <BodyPresentationMaker />

        {backgroundModal.isOpen && (
          <BackgroundEditorModal
            initialBackground={presentation.slides[presentation.currentIndex]?.background}
            onApply={handleBackgroundApply}
            onClose={backgroundModal.close}
          />
        )}
      </div>

      {/* Модальное окно плеера */}
      {playerModal.isOpen && (
        <PlayerScreen
          presentation={presentation}
          onClose={playerModal.close}
        />
      )}
    </>
  );
}

function App() {
  return (
    <Provider store={store}>
      <PresentationEditor />
    </Provider>
  );
}

export default App;
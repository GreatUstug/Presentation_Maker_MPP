// App.tsx
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Header from './components/Header/Header';
import ToolBar from './components/ToolBar/ToolBar';
import BodyPresentationMaker from './components/BodyPresentationMaker/BodyPresentationMaker';
import BackgroundEditorModal from './components/BackgroundEditorModal/BackgroundEditorModal';
import ThemeToggle from './components/ThemeToggle/ThemeToggle';
import { usePresentation } from './hooks/usePresentation';
import { useModal } from './hooks/useModal';
import { usePDFExport } from './hooks/usePDFExport';
import type { ToolAction } from './components/ToolBar/ToolBar';
import type { BackgroundData } from './components/BackgroundEditorModal/BackgroundEditorModal';
import { logoutUser } from './store/slices/authSlice';
import { appwriteService } from './services/appwriteService';
import { updateSystemTheme } from './store/slices/themeSlice';
import type { RootState } from './store/';
import type { Presentation } from './types/presentation';
import './components/styles/global.css';

// Функция для применения темы к body
const applyThemeToBody = (isDark: boolean) => {
  if (isDark) {
    document.body.setAttribute('data-theme', 'dark');
    document.body.classList.add('dark-theme');
    document.body.classList.remove('light-theme');
  } else {
    document.body.setAttribute('data-theme', 'light');
    document.body.classList.add('light-theme');
    document.body.classList.remove('dark-theme');
  }
};

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated, loading: authLoading } = useSelector((state: RootState) => state.auth);
  const { isDark, mode } = useSelector((state: RootState) => state.theme);

  const [isSaving, setIsSaving] = useState(false);
  const [appwriteReady, setAppwriteReady] = useState(false);
  const [connectionCheck, setConnectionCheck] = useState<{
    success: boolean;
    error?: string;
    missingAttributes?: string[]
  } | null>(null);

  const initializedRef = useRef(false);
  const mediaQueryRef = useRef<MediaQueryList | null>(null);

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
    handleAddTextElement,
    getCurrentSlide,
  } = usePresentation();

  // Хук для экспорта PDF - убраны прогресс-бары
  const {
    exportPresentation,
    isExporting: isExportingPDF,
  } = usePDFExport();

  const backgroundModal = useModal();
  const currentSlide = getCurrentSlide();

  // Эффект для применения темы при загрузке и изменении
  useEffect(() => {
    applyThemeToBody(isDark);

    return () => {
      if (mediaQueryRef.current) {
        mediaQueryRef.current.removeEventListener('change', handleSystemThemeChange);
      }
    };
  }, [isDark]);

  // Слушатель изменения системной темы
  useEffect(() => {
    if (mode === 'system') {
      mediaQueryRef.current = window.matchMedia('(prefers-color-scheme: dark)');

      const handleSystemThemeChange = (e: MediaQueryListEvent) => {
        dispatch(updateSystemTheme());
      };

      mediaQueryRef.current.addEventListener('change', handleSystemThemeChange);

      return () => {
        if (mediaQueryRef.current) {
          mediaQueryRef.current.removeEventListener('change', handleSystemThemeChange);
        }
      };
    }
  }, [mode, dispatch]);

  // Проверка подключения к Appwrite после успешной аутентификации
  useEffect(() => {
    if (isAuthenticated && user && !initializedRef.current) {
      initializedRef.current = true;

      const checkAppwriteConnection = async () => {
        console.log('Проверка подключения к Appwrite...');
        try {
          const result = await appwriteService.checkConnection();
          setConnectionCheck(result);

          if (result.success) {
            setAppwriteReady(true);
            console.log('✓ Appwrite готов к работе');
          } else {
            console.error('❌ Ошибка инициализации Appwrite:', result.error);
          }
        } catch (error) {
          console.error('Ошибка проверки подключения:', error);
        }
      };

      checkAppwriteConnection();
    }
  }, [isAuthenticated, user]);

  // Автоматическое сохранение
  useEffect(() => {
    if (appwriteReady && isAuthenticated && presentation.slides.length > 0) {
      scheduleSave();
    }
  }, [presentation, scheduleSave, appwriteReady, isAuthenticated]);

// В App.tsx в handleExportPDF
  // В App.tsx в handleExportPDF
  const handleExportPDF = useCallback(async () => {
    if (!appwriteReady) {
      alert('Appwrite не готов. Проверьте подключение.');
      return;
    }

    try {
      console.log('Запуск экспорта PDF...');

      const presentationData: Presentation = {
        id: presentation.id,
        title: presentation.title,
        slides: presentation.slides.map(slide => ({
          ...slide,
          elements: slide.elements || []
        })),
        history: presentation.history,
        currentIndex: presentation.currentIndex,
        selectedContent: presentation.selectedContent,
        date_created: presentation.date_created,
        date_updated: Date.now(),
      };

      // Экспорт с увеличенным текстом
      await exportPresentation(presentationData, {
        fullPage: true,
        margin: 0,
        includeSlideNumbers: false,
        orientation: 'landscape',
        quality: 'high',
        format: 'a4',
        textScale: 2.0, // УВЕЛИЧЕННЫЙ коэффициент для текста
      });

      console.log('Экспорт PDF успешно завершен');

    } catch (error) {
      console.error('Ошибка экспорта PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
      alert(`Ошибка экспорта в PDF: ${errorMessage}`);
    }
  }, [presentation, exportPresentation, appwriteReady]);
  // Обновленный обработчик действий ToolBar
  const handleToolbarAction = useCallback((action: ToolAction) => {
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
      case "addText":
        handleAddTextElement();
        break;
      case "settings":
        alert('Настройки будут доступны в будущих версиях');
        break;
      case "playPresentation":
        if (presentation.slides.length === 0) {
          alert('Добавьте хотя бы один слайд для запуска презентации');
          return;
        }
        navigate(`/player/${presentation.id}`);
        break;
      case "exportPDF": // Добавлен обработчик экспорта PDF
        if (isExportingPDF) {
          alert('Экспорт уже выполняется...');
          return;
        }
        if (presentation.slides.length === 0) {
          alert('Нет слайдов для экспорта');
          return;
        }
        handleExportPDF();
        break;
      default:
        handleAction(action);
    }
  }, [
    appwriteReady,
    backgroundModal,
    savePresentation,
    handleAction,
    handleUndo,
    handleRedo,
    handleAddImage,
    handleAddTextElement,
    presentation.slides.length,
    presentation.id,
    navigate,
    isExportingPDF,
    handleExportPDF,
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
        await dispatch(logoutUser() as any);
        resetPresentationState();
        setTimeout(() => {
          appwriteService.setLoggingOut(false);
          navigate('/auth');
        }, 1000);
      } catch (error) {
        console.error('Error during logout:', error);
      } finally {
        setIsSaving(false);
      }
    }
  }, [dispatch, savePresentation, resetPresentationState, navigate]);

  // Если Appwrite не готов, показываем ошибку подключения
  if (!appwriteReady && isAuthenticated) {
    return (
      <div className="appwrite-error-container">
        <div className="appwrite-error">
          <h2>Ошибка подключения к Appwrite</h2>
          <p>{connectionCheck?.error || 'Не удалось подключиться к серверу'}</p>
          {connectionCheck?.missingAttributes && (
            <div className="missing-attributes">
              <p>Отсутствуют атрибуты:</p>
              <ul>
                {connectionCheck.missingAttributes.map(attr => (
                  <li key={attr}>{attr}</li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={() => window.location.reload()}>
            Перезагрузить страницу
          </button>
        </div>
      </div>
    );
  }

  // Если не аутентифицирован, редирект произойдет через AuthGuard
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="app-container" onClick={clearAllSelections}>
      <Header
        title={presentation.title}
        onTitleChange={handleTitleChange}
        user={user}
        onLogout={handleLogout}
        loading={authLoading}
        isSaving={isSaving}
      />

      <div className="main-content">
        <ToolBar
          onAction={handleToolbarAction}
          canUndo={presentation.history.past.length > 0}
          canRedo={presentation.history.future.length > 0}
          isExportingPDF={isExportingPDF}
        />

        <BodyPresentationMaker />
      </div>

      {backgroundModal.isOpen && currentSlide && (
        <BackgroundEditorModal
          initialBackground={currentSlide.background}
          onApply={handleBackgroundApply}
          onClose={backgroundModal.close}
        />
      )}
    </div>
  );
}

export default App;
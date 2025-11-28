// App.tsx
import React, { useEffect, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';
import Header from './components/Header/Header';
import ToolBar from './components/ToolBar/ToolBar';
import BodyPresentationMaker from './components/BodyPresentationMaker/BodyPresentationMaker';
import BackgroundEditorModal from './components/BackgroundEditorModal/BackgroundEditorModal';
import { usePresentation } from './hooks/usePresentation';
import { useModal } from './hooks/useModal';
import type { ToolAction } from './components/ToolBar/ToolBar';
import type { BackgroundData } from './hooks/useBackgroundEditor';
import { logoutUser } from './store/slices/authSlice';
import { appwriteService } from './services/appwriteService';

function PresentationEditor() {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);
  const authLoading = useSelector((state: any) => state.auth.loading);
  const [isSaving, setIsSaving] = useState(false);
  const [appwriteReady, setAppwriteReady] = useState(false);
  const [connectionCheck, setConnectionCheck] = useState<{ success: boolean; error?: string; missingAttributes?: string[] } | null>(null);

  const {
    presentation,
    handleTitleChange,
    handleAction,
    handleSlideOrderChange,
    handleElementMove,
    handleElementResize,
    handleApplyBackground,
    handleElementSelect,
    handleSelectSlide,
    clearAllSelections,
    scheduleSave,
    savePresentation,
  } = usePresentation();

  const backgroundModal = useModal();

  // Проверка подключения к Appwrite
  useEffect(() => {
    const initializeAppwrite = async () => {
      console.log('Инициализация Appwrite...');
      const result = await appwriteService.checkConnection(); // Исправлено: checkConnection вместо checkAPIKey
      setConnectionCheck(result);

      if (result.success) {
        setAppwriteReady(true);
        console.log('✓ Appwrite готов к работе');
      } else {
        console.error('❌ Ошибка инициализации Appwrite:', result.error);
      }
    };

    initializeAppwrite();
  }, []);

  // Автоматическое сохранение
  useEffect(() => {
    if (appwriteReady && presentation.slides.length > 0) {
      scheduleSave();
    }
  }, [presentation, scheduleSave, appwriteReady]);

  const handleToolbarAction = React.useCallback((action: ToolAction) => {
    if (!appwriteReady) {
      alert('Appwrite не готов. Проверьте подключение.');
      return;
    }

    if (action === "editBackground") {
      backgroundModal.open();
    } else if (action === "safe") {
      setIsSaving(true);
      savePresentation().finally(() => {
        setTimeout(() => setIsSaving(false), 1000);
      });
    } else {
      handleAction(action);
    }
  }, [handleAction, backgroundModal, savePresentation, appwriteReady]);

  const handleBackgroundApply = React.useCallback((newBackgroundData: BackgroundData) => {
    let background: any = null;

    switch (newBackgroundData.type) {
      case 'color':
        background = { type: 'color', value: newBackgroundData.value };
        break;
      case 'image':
        background = {
          type: 'image',
          url: newBackgroundData.url!,
          source: 'storage'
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
  }, [handleApplyBackground, backgroundModal]);

  const handleLogout = React.useCallback(() => {
    dispatch(logoutUser());
  }, [dispatch]);

  // Экран загрузки/ошибки
  if (!appwriteReady) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h2>Настройка Appwrite</h2>

        {connectionCheck && !connectionCheck.success && (
          <>
            <div style={{
              background: '#fff3cd',
              border: '1px solid #ffeaa7',
              borderRadius: '8px',
              padding: '20px',
              margin: '20px 0',
              maxWidth: '600px',
              textAlign: 'left'
            }}>
              <h3 style={{ color: '#856404', marginTop: 0 }}>Требуется настройка</h3>

              {connectionCheck.missingAttributes && connectionCheck.missingAttributes.length > 0 ? (
                <>
                  <p><strong>Отсутствуют атрибуты в коллекции:</strong></p>
                  <ul>
                    {connectionCheck.missingAttributes.map(attr => (
                      <li key={attr} style={{ color: '#dc3545' }}>{attr}</li>
                    ))}
                  </ul>

                  <div style={{ marginTop: '20px' }}>
                    <h4>Как исправить:</h4>
                    <ol>
                      <li>В Appwrite Console перейдите в <strong>Databases</strong> → ваша база → коллекция <strong>presentations</strong></li>
                      <li>Нажмите <strong>"Attributes"</strong></li>
                      <li>Создайте следующие атрибуты:
                        <ul>
                          <li><code>title</code> - String</li>
                          <li><code>slides</code> - String</li>
                          <li><code>history</code> - String</li>
                          <li><code>currentIndex</code> - Integer</li>
                          <li><code>selectedContent</code> - String</li>
                        </ul>
                      </li>
                      <li>Обновите страницу после создания атрибутов</li>
                    </ol>
                  </div>
                </>
              ) : (
                <p>{connectionCheck.error}</p>
              )}
            </div>

            <button
              onClick={() => window.location.reload()}
              style={{
                padding: '10px 20px',
                background: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Обновить страницу
            </button>
          </>
        )}

        {!connectionCheck && (
          <p>Проверка подключения к Appwrite...</p>
        )}
      </div>
    );
  }

  return (
    <div onClick={clearAllSelections}>
      <Header
        title={presentation.title}
        onTitleChange={handleTitleChange}
        user={user}
        onLogout={handleLogout}
        loading={authLoading}
        isSaving={isSaving}
      />
      <ToolBar onAction={handleToolbarAction} />

      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        onElementMove={handleElementMove}
        onElementResize={handleElementResize}
        onSlideOrderChange={handleSlideOrderChange}
        slideSelection={{ slideIds: presentation.selectedContent.slideIds, startIndex: -1 }}
        selectedElementIds={presentation.selectedContent.elementIds}
      />

      {backgroundModal.isOpen && (
        <BackgroundEditorModal
          initialBackground={presentation.slides[presentation.currentIndex]?.background}
          onApply={handleBackgroundApply}
          onClose={backgroundModal.close}
        />
      )}
    </div>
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
// App.tsx
import { useCallback } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './store/hooks';
import type { ToolAction } from './components/ToolBar/ToolBar.tsx';
import Header from './components/Header/Header.tsx';
import ToolBar from './components/ToolBar/ToolBar.tsx';
import BodyPresentationMaker from './components/BodyPresentationMaker/BodyPresentationMaker.tsx';
import BackgroundEditorModal from "./components/BackgroundEditorModal/BackgroundEditorModal.tsx";
import styles from './components/styles/App.module.css';
import { useModal } from './hooks/useModal';

// Импортируем все actions из вашего слайса
import {
  updateTitle,
  setCurrentSlide,
  addSlide,
  deleteSlide,
  addTextElement,
  addImageElement,
  updateElementPosition,
  updateElementSize,
  updateSlideBackground,
  updateSlidesOrder,
} from './store/slices/presentationSlice';

function PresentationEditor() {
  const dispatch = useAppDispatch();
  const presentation = useAppSelector((state) => state.presentation);

  // Получаем selection из store если он есть, иначе используем пустой массив
  const selectedElementIds = useAppSelector((state) =>
    state.presentation.selectedContent?.elementIds || []
  );

  const backgroundModal = useModal();

  const handleTitleChange = useCallback((newTitle: string) => {
    dispatch(updateTitle(newTitle));
  }, [dispatch]);

  const handleAction = useCallback((action: ToolAction) => {
    switch (action) {
      case 'add':
        dispatch(addSlide());
        break;
      case 'delete':
        if (presentation.slides[presentation.currentIndex]) {
          dispatch(deleteSlide(presentation.slides[presentation.currentIndex].id));
        }
        break;
      case 'addText':
        dispatch(addTextElement({ x: 100, y: 100 }));
        break;
      case 'addImage':
        const url = prompt('Введите URL изображения:');
        if (url) {
          dispatch(addImageElement({ url, x: 200, y: 200 }));
        }
        break;
      // Добавьте другие действия по необходимости
      default:
        console.warn('Неизвестное действие:', action);
    }
  }, [dispatch, presentation]);

  const handleSelectSlide = useCallback((index: number, isMultiSelect: boolean = false) => {
    if (!isMultiSelect) {
      dispatch(setCurrentSlide(index));
    }
    // Здесь можно добавить логику для multi-select если нужно
  }, [dispatch]);

  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    // Временная реализация - можно добавить в слайс при необходимости
    console.log('Element selected:', elementId, isMultiSelect);
  }, []);

  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    dispatch(updateElementPosition({ elementId, x: newX, y: newY }));
  }, [dispatch]);

  const handleElementResize = useCallback((elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => {
    dispatch(updateElementSize({
      elementId,
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight
    }));
  }, [dispatch]);

  const handleSlideOrderChange = useCallback((newSlides: any[]) => {
    dispatch(updateSlidesOrder(newSlides));
  }, [dispatch]);

  const handleApplyBackground = useCallback((newBackgroundData: any) => {
    let background: any = null;

    switch (newBackgroundData.type) {
      case 'color':
        background = { type: 'color', value: newBackgroundData.value };
        break;
      case 'image':
        background = { type: 'image', url: newBackgroundData.url };
        break;
      case 'gradient':
        background = {
          type: 'gradient',
          colors: newBackgroundData.colors,
          direction: newBackgroundData.direction
        };
        break;
      case 'clear':
        background = null;
        break;
    }

    dispatch(updateSlideBackground(background));
    backgroundModal.close();
  }, [dispatch, backgroundModal]);

  const handleToolbarAction = useCallback((action: ToolAction) => {
    if (action === "editBackground") {
      backgroundModal.open();
    } else {
      handleAction(action);
    }
  }, [handleAction, backgroundModal]);

  const clearAllSelections = useCallback(() => {
    // Временная реализация
    console.log('Clear selections');
  }, []);

  return (
    <div className={styles.app} onClick={clearAllSelections}>
      <Header title={presentation.title} onTitleChange={handleTitleChange} />
      <ToolBar onAction={handleToolbarAction} />

      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        onElementMove={handleElementMove}
        onElementResize={handleElementResize}
        onSlideOrderChange={handleSlideOrderChange}
        slideSelection={{ slideIds: [], startIndex: -1 }} // Временное значение
        selectedElementIds={selectedElementIds}
      />

      {backgroundModal.isOpen && (
        <BackgroundEditorModal
          initialBackground={presentation.slides[presentation.currentIndex]?.background}
          onApply={handleApplyBackground}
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
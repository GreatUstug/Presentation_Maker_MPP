// App.tsx
import { useCallback } from 'react';
import type {ToolAction} from './components/ToolBar/ToolBar.tsx';
import Header from './components/Header/Header.tsx';
import ToolBar from './components/ToolBar/ToolBar.tsx';
import BodyPresentationMaker from './components/BodyPresentationMaker/BodyPresentationMaker.tsx';
import BackgroundEditorModal from "./components/BackgroundEditorModal/BackgroundEditorModal.tsx";
import styles from './components/styles/App.module.css';
import { usePresentation } from './hooks/usePresentation';
import { useSelection } from './hooks/useSelection';
import { useModal } from './hooks/useModal';
import {initPresentation} from "./tests/presentationTest.ts";

function App() {
  const {
    presentation,
    handleTitleChange,
    handleAction,
    handleSlideOrderChange,
    setPresentation
  } = usePresentation(initPresentation);

  const {
    slideSelection,
    selectedElementIds,
    handleSelectSlide: baseHandleSelectSlide,
    handleElementSelect,
    clearAllSelections
  } = useSelection();

  const backgroundModal = useModal();

  const handleSelectSlide = useCallback((index: number, isMultiSelect: boolean = false) => {
    const slideId = presentation.slides[index].id;
    baseHandleSelectSlide(index, isMultiSelect, slideId);

    if (!isMultiSelect) {
      setPresentation(prev => ({ ...prev, currentIndex: index }));
    }
  }, [presentation.slides, baseHandleSelectSlide, setPresentation]);

  // В функции App.tsx обновите handleElementMove:

  // В App.tsx ЗАМЕНИТЕ функцию handleElementMove:

  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    setPresentation(prev => {
      const currentSlide = prev.slides[prev.currentIndex];

      // Находим элемент, который инициировал перемещение
      const draggedElement = currentSlide.elements.find(el => el.id === elementId);
      if (!draggedElement) return prev;

      // Вычисляем смещение для этого элемента
      const deltaX = newX - draggedElement.x;
      const deltaY = newY - draggedElement.y;

      // Находим все элементы для перемещения (все выделенные элементы)
      const elementsToMove = selectedElementIds.includes(elementId)
        ? selectedElementIds
        : [elementId];

      console.log('Moving elements:', elementsToMove, 'delta:', deltaX, deltaY); // Для отладки

      return {
        ...prev,
        slides: prev.slides.map((slide, index) =>
          index === prev.currentIndex ? {
            ...slide,
            elements: slide.elements.map(element => {
              // Если элемент не входит в перемещаемые - оставляем как есть
              if (!elementsToMove.includes(element.id)) {
                return element;
              }

              // Вычисляем новую позицию для каждого элемента
              const elementNewX = element.x + deltaX;
              const elementNewY = element.y + deltaY;

              return {
                ...element,
                x: elementNewX,
                y: elementNewY
              };
            })
          } : slide
        )
      };
    });
  }, [selectedElementIds, setPresentation]);

  const handleApplyBackground = useCallback((newBackgroundData: BackgroundData) => {
    setPresentation(prev => {
      const updatedSlides = [...prev.slides];
      const updatedSlide = { ...updatedSlides[prev.currentIndex] };

      switch (newBackgroundData.type) {
        case 'color':
          updatedSlide.background = { type: 'color', value: newBackgroundData.value! };
          break;
        case 'image':
          updatedSlide.background = { type: 'image', url: newBackgroundData.url! };
          break;
        case 'gradient':
          updatedSlide.background = {
            type: 'gradient',
            colors: newBackgroundData.colors!,
            direction: newBackgroundData.direction!
          };
          break;
        case 'clear':
          updatedSlide.background = undefined;
          break;
      }

      updatedSlides[prev.currentIndex] = updatedSlide;
      return { ...prev, slides: updatedSlides };
    });

    backgroundModal.close();
  }, [setPresentation, backgroundModal]);

  const handleToolbarAction = useCallback((action: ToolAction) => {
    if (action === "editBackground") {
      backgroundModal.open();
    } else {
      handleAction(action);
    }
  }, [handleAction, backgroundModal]);

  const handleElementResize = useCallback((elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => {
    setPresentation(prev => {
      return {
        ...prev,
        slides: prev.slides.map((slide, index) =>
          index === prev.currentIndex ? {
            ...slide,
            elements: slide.elements.map(element =>
              element.id === elementId ? {
                ...element,
                x: newX,
                y: newY,
                width: newWidth,
                height: newHeight
              } : element
            )
          } : slide
        )
      };
    });
  }, [setPresentation]);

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
        slideSelection={slideSelection}
        selectedElementIds={selectedElementIds} // Добавляем пропс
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

export default App;
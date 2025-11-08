// App.tsx
import { useState, useCallback } from 'react';
import Header from './components/Header.tsx';
import ToolBar from './components/ToolBar.tsx';
import BodyPresentationMaker from './components/BodyPresentationMaker.tsx';
import BackgroundEditorModal from "./components/BackgroundEditorModal.tsx";
import styles from './components/styles/App.module.css';
import type { Presentation } from "./types/presentation.ts";
import type { ToolAction } from './components/ToolBar.tsx';
import type { Slides } from "./types/slides.ts";
import type { BackgroundData } from './components/BackgroundEditorModal.tsx';
import { updatePresentationTitle } from "./utils/presentationUtils.ts";
import { handlePresentationAction } from "./utils/presentationMakerUtils.ts";
import {initPresentation} from "./tests/presentationTest.ts";

function App() {
  const [presentation, setPresentation] = useState<Presentation>(initPresentation);
  const [slideSelection, setSlideSelection] = useState({
    slideIds: [],
    startIndex: -1
  });
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);

  const handleSelectSlide = useCallback((index: number, isMultiSelect: boolean = false) => {
    if (isMultiSelect) {
      const slideId = presentation.slides[index].id;
      setSlideSelection(prev => {
        const isSelected = prev.slideIds.includes(slideId);
        if (isSelected) {
          return {
            ...prev,
            slideIds: prev.slideIds.filter(id => id !== slideId)
          };
        } else {
          return {
            ...prev,
            slideIds: [...prev.slideIds, slideId],
            startIndex: prev.startIndex === -1 ? index : prev.startIndex
          };
        }
      });
    } else {
      const slideId = presentation.slides[index].id;
      setSlideSelection({
        slideIds: [slideId],
        startIndex: index
      });
      setPresentation(prev => ({ ...prev, currentIndex: index }));
    }
  }, [presentation.slides]);

  const handleTitleChange = useCallback((newTitle: string) => {
    const newPresentation = updatePresentationTitle(presentation, newTitle);
    setPresentation(newPresentation);
  }, [presentation]);

  const handleAction = useCallback((action: ToolAction) => {
    if (action === "editBackground") {
      openBackgroundModal();
      return;
    }

    const newPresentation = handlePresentationAction(action, presentation);
    if (newPresentation && newPresentation !== presentation) {
      setPresentation(newPresentation);
    }
  }, [presentation]);

  // УЛУЧШЕННАЯ ФУНКЦИЯ ДЛЯ ВЫДЕЛЕНИЯ ЭЛЕМЕНТОВ
  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    setPresentation(prev => {
      const currentElementIds = prev.selectedContent?.elementIds || [];

      let newElementIds: string[];

      if (isMultiSelect) {
        // Множественное выделение - добавляем/убираем элемент
        if (currentElementIds.includes(elementId)) {
          newElementIds = currentElementIds.filter(id => id !== elementId);
        } else {
          newElementIds = [...currentElementIds, elementId];
        }
      } else {
        // Одиночное выделение - заменяем выделение
        newElementIds = [elementId];
      }

      return {
        ...prev,
        selectedContent: {
          ...prev.selectedContent,
          elementIds: newElementIds
        }
      };
    });
  }, []);

  // ФУНКЦИЯ ДЛЯ СНЯТИЯ ВЫДЕЛЕНИЯ С ЭЛЕМЕНТОВ
  const handleClearElementSelection = useCallback(() => {
    setPresentation(prev => ({
      ...prev,
      selectedContent: {
        ...prev.selectedContent,
        elementIds: []
      }
    }));
  }, []);

  const handleSlideOrderChange = useCallback((newSlides: Slides) => {
    setPresentation(prev => {
      const currentSlideId = prev.slides[prev.currentIndex].id;
      const newCurrentIndex = newSlides.findIndex(slide => slide.id === currentSlideId);

      return {
        ...prev,
        slides: newSlides,
        currentIndex: newCurrentIndex !== -1 ? newCurrentIndex : prev.currentIndex
      };
    });
  }, []);

  // УЛУЧШЕННАЯ ФУНКЦИЯ ДЛЯ ПЕРЕМЕЩЕНИЯ ЭЛЕМЕНТОВ
  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    setPresentation(prev => {
      const selectedElementIds = prev.selectedContent?.elementIds || [];
      const currentSlide = prev.slides[prev.currentIndex];

      // Находим элемент, за который тащим
      const draggedElement = currentSlide.elements.find(el => el.id === elementId);
      if (!draggedElement) return prev;

      // Вычисляем смещение для перетаскиваемого элемента
      const deltaX = newX - draggedElement.x;
      const deltaY = newY - draggedElement.y;

      // Если перемещаемый элемент выделен, перемещаем все выделенные элементы
      const elementsToMove = selectedElementIds.includes(elementId)
        ? selectedElementIds
        : [elementId];

      const updatedSlides = prev.slides.map((slide, index) => {
        if (index === prev.currentIndex) {
          return {
            ...slide,
            elements: slide.elements.map(element => {
              if (elementsToMove.includes(element.id)) {
                return {
                  ...element,
                  x: element.x + deltaX,
                  y: element.y + deltaY
                };
              }
              return element;
            })
          };
        }
        return slide;
      });

      return {
        ...prev,
        slides: updatedSlides
      };
    });
  }, []);

  const openBackgroundModal = useCallback(() => {
    setIsBackgroundModalOpen(true);
  }, []);

  const closeBackgroundModal = useCallback(() => {
    setIsBackgroundModalOpen(false);
  }, []);

  const handleApplyBackground = useCallback((newBackgroundData: BackgroundData) => {
    const updatedSlides = [...presentation.slides];
    const currentSlideIndex = presentation.currentIndex;

    const updatedSlide = { ...updatedSlides[currentSlideIndex] };

    switch (newBackgroundData.type) {
      case 'color':
        updatedSlide.background = {
          type: 'color',
          value: newBackgroundData.value
        };
        break;
      case 'image':
        updatedSlide.background = {
          type: 'image',
          url: newBackgroundData.url
        };
        break;
      case 'gradient':
        updatedSlide.background = {
          type: 'gradient',
          colors: newBackgroundData.colors || ['#ff0000', '#00ff00'],
          direction: newBackgroundData.direction || 'horizontal'
        };
        break;
      case 'clear':
        updatedSlide.background = undefined;
        break;
      default:
        break;
    }

    updatedSlides[currentSlideIndex] = updatedSlide;

    setPresentation(prev => ({
      ...prev,
      slides: updatedSlides
    }));

    closeBackgroundModal();
  }, [presentation.slides, presentation.currentIndex, closeBackgroundModal]);

  const clearSlideSelection = useCallback(() => {
    setSlideSelection({ slideIds: [], startIndex: -1 });
  }, []);

  return (
    <div className={styles.app} onClick={() => {
      clearSlideSelection();
      handleClearElementSelection();
    }}>
      <Header title={presentation.title} onTitleChange={handleTitleChange} />
      <ToolBar onAction={handleAction} />
      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        onElementMove={handleElementMove} // Добавьте эту строку
        onSlideOrderChange={handleSlideOrderChange}
        slideSelection={slideSelection}
      />

      {isBackgroundModalOpen && (
        <BackgroundEditorModal
          initialBackground={presentation.slides[presentation.currentIndex]?.background}
          onApply={handleApplyBackground}
          onClose={closeBackgroundModal}
        />
      )}
    </div>
  );
}

export default App;
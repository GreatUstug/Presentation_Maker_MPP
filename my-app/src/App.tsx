// App.tsx
import { useState } from 'react';
import Header from './components/Header.tsx';
import ToolBar from './components/ToolBar.tsx';
import BodyPresentationMaker from './components/BodyPresentationMaker.tsx';
import BackgroundEditorModal from "./components/BackgroundEditorModal.tsx"; // РАСКОММЕНТИРОВАТЬ
import styles from './components/styles/App.module.css';
import type { Presentation } from "./types/presentation.ts";
import type { ToolAction } from './components/ToolBar.tsx';
import type { Slides } from "./types/slides.ts";
import type { BackgroundData } from './components/BackgroundEditorModal.tsx'; // Добавить импорт типа
import { updatePresentationTitle } from "./utils/presentationUtils.ts";
import { handlePresentationAction } from "./utils/presentationMakerUtils.ts";
import {initPresentation} from "./tests/presentationTest.ts";

function App() {
  const [presentation, setPresentation] = useState<Presentation>(initPresentation);
  const [slideSelection, setSlideSelection] = useState({
    slideIds: [],
    startIndex: -1
  });
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false); // Состояние модального окна

  const handleSelectSlide = (index: number, isMultiSelect: boolean = false) => {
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
  };

  const handleTitleChange = (newTitle: string) => {
    const newPresentation = updatePresentationTitle(presentation, newTitle);
    setPresentation(newPresentation);
  };

  const handleAction = (action: ToolAction) => {
    if (action === "editBackground") {
      openBackgroundModal(); // ОТКРЫВАЕМ МОДАЛЬНОЕ ОКНО
      return;
    }

    const newPresentation = handlePresentationAction(action, presentation);
    if (newPresentation && newPresentation !== presentation) {
      setPresentation(newPresentation);
    }
  };

  const handleElementSelect = (elementId: string) => {
    setPresentation(prev => ({
      ...prev,
      selectedContent: {
        ...prev.selectedContent,
        elementIds: [elementId],
      }
    }));
  };

  const handleSlideOrderChange = (newSlides: Slides) => {
    setPresentation(prev => {
      const currentSlideId = prev.slides[prev.currentIndex].id;
      const newCurrentIndex = newSlides.findIndex(slide => slide.id === currentSlideId);

      return {
        ...prev,
        slides: newSlides,
        currentIndex: newCurrentIndex !== -1 ? newCurrentIndex : prev.currentIndex
      };
    });
  };

  // ФУНКЦИИ ДЛЯ РАБОТЫ С МОДАЛЬНЫМ ОКНОМ ФОНА
  const openBackgroundModal = () => {
    setIsBackgroundModalOpen(true);
  };

  const closeBackgroundModal = () => {
    setIsBackgroundModalOpen(false);
  };

  // ФУНКЦИЯ ДЛЯ ПРИМЕНЕНИЯ ФОНА
  const handleApplyBackground = (newBackgroundData: BackgroundData) => {
    const updatedSlides = [...presentation.slides];
    const currentSlideIndex = presentation.currentIndex;

    // Обновляем фон текущего слайда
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
  };

  const clearSlideSelection = () => {
    setSlideSelection({ slideIds: [], startIndex: -1 });
  };

  return (
    <div className={styles.app} onClick={clearSlideSelection}>
      <Header title={presentation.title} onTitleChange={handleTitleChange} />
      <ToolBar onAction={handleAction} />
      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        onSlideOrderChange={handleSlideOrderChange}
        slideSelection={slideSelection}
      />

      {/* РАСКОММЕНТИРОВАТЬ МОДАЛЬНОЕ ОКНО */}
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
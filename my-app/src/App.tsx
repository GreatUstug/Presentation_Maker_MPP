// App.tsx
import { useState } from 'react';
import Header from './components/Header.tsx';
import ToolBar from './components/ToolBar.tsx';
import BodyPresentationMaker from './components/BodyPresentationMaker.tsx';
import styles from './components/styles/App.module.css';
import type { Presentation } from "./types/presentation.ts";
import type { ToolAction } from './components/ToolBar.tsx';
import type { Slides } from "./types/slides.ts";
import { updatePresentationTitle } from "./utils/presentationUtils.ts";
import { handlePresentationAction } from "./utils/presentationMakerUtils.ts";
import {initPresentation} from "./tests/presentationTest.ts";

function App() {
  const [presentation, setPresentation] = useState<Presentation>(initPresentation);

  const handleSelectSlide = (index: number) => {
    setPresentation(prev => ({ ...prev, currentIndex: index }));
  };

  const handleTitleChange = (newTitle: string) => {
    const newPresentation = updatePresentationTitle(presentation, newTitle);
    setPresentation(newPresentation);
  };

  const handleAction = (action: ToolAction) => {
    if (action === "editBackground") {
      // openModal();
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

  // ДОБАВЛЕНА ФУНКЦИЯ ДЛЯ ИЗМЕНЕНИЯ ПОРЯДКА СЛАЙДОВ
  const handleSlideOrderChange = (newSlides: Slides) => {
    setPresentation(prev => {
      // Сохраняем ID текущего слайда
      const currentSlideId = prev.slides[prev.currentIndex].id;

      // Находим новый индекс текущего слайда
      const newCurrentIndex = newSlides.findIndex(slide => slide.id === currentSlideId);

      return {
        ...prev,
        slides: newSlides,
        currentIndex: newCurrentIndex !== -1 ? newCurrentIndex : prev.currentIndex
      };
    });
  };

  return (
    <div className={styles.app}>
      <Header title={presentation.title} onTitleChange={handleTitleChange} />
      <ToolBar onAction={handleAction} />
      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        onSlideOrderChange={handleSlideOrderChange} // РАСКОММЕНТИРОВАНО
      />
    </div>
  );
}

export default App;
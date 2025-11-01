// App.tsx
import { useState } from 'react';
import Header from './components/Header.tsx';
import ToolBar from './components/ToolBar.tsx';
import BodyPresentationMaker from './components/BodyPresentationMaker.tsx';
// import BackgroundEditorModal  from "./components/BackgroundEditorModal.tsx";
import styles from './components/styles/App.module.css';
import type { Presentation } from "./types/presentation.ts";
import type { ToolAction } from './components/ToolBar.tsx';
import { updatePresentationTitle } from "./utils/presentationUtils.ts";
import { handlePresentationAction } from "./utils/presentationMakerUtils.ts";
import {initPresentation} from "./tests/presentationTest.ts";
// import { moveSlide } from "./utils/slideUtils.ts"; // Импортируем moveSlide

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

  // --- ОБНОВЛЁННАЯ ФУНКЦИЯ ДЛЯ ОБНОВЛЕНИЯ ПОРЯДКА СЛАЙДОВ ---
  // const handleSlideOrderChange = (fromIndex: number, toIndex: number) => {
  //   const result = moveSlide(presentation, fromIndex, toIndex);
  //   if (result) {
  //     setPresentation(result.updatedPresentation);
  //     // Если нужно, можно обработать команду result.command
  //     console.log('Slide moved, command:', result.command);
  //   }
  // };
  // // --- /ОБНОВЛЁННАЯ ФУНКЦИЯ ---

  // const handleApplyBackground = (newBackgroundData: BackgroundData) => {
  //   const updatedPresentation = applyBackground(newBackgroundData, presentation, presentation.currentIndex);
  //   setPresentation(updatedPresentation);
  //   closeModal();
  // };
  //
  // const { isModalOpen, openModal, closeModal, applyBackground } = useBackgroundEditor();

  return (
    <div className={styles.app}>
      <Header title={presentation.title} onTitleChange={handleTitleChange} />
      <ToolBar onAction={handleAction} />
      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
        onElementSelect={handleElementSelect}
        // onSlideOrderChange={handleSlideOrderChange} // Передаем обновленную функцию
      />
      {/*{isModalOpen && (*/}
      {/*  <BackgroundEditorModal*/}
      {/*    initialBackground={presentation.slides[presentation.currentIndex]?.background}*/}
      {/*    onApply={handleApplyBackground}*/}
      {/*    onClose={closeModal}*/}
      {/*  />*/}
      {/*)}*/}
    </div>
  );
}

export default App;
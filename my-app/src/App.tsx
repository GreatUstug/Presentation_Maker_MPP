import React, {useState} from 'react';

import Header from './components/Header.tsx'
import ToolBar from './components/ToolBar.tsx'
import BodyPresentationMaker from './components/BodyPresentationMaker.tsx'
import styles from './components/styles/App.module.css'

import type { Presentation } from "./types/presentation.ts";
import {updatePresentationTitle} from "./utils/presentationUtils.ts"
import {addSlide, deleteSlide} from "./utils/slideUtils.ts"

const initPresentation: Presentation = {
  id: "presentation",
  title: "Old Title",
  slides: [],
  history: { past: [], future: [] },
  currentIndex: 0,
  date_created: Date.now(),
  date_updated: Date.now(),
};

function App() {
  const [presentation, setPresentation] = useState<Presentation>(initPresentation);

  const handleTitleChange = (newTitle: string) => {
    const newPresentation = updatePresentationTitle(presentation, newTitle);
    setPresentation(newPresentation);
  }

  const handleAction = (action: toolAction) => {}

  return (
    <div className={styles.app}>
      <Header title={presentation.title}
              onTitleChange={handleTitleChange}
      ></Header>
      <ToolBar></ToolBar>
      <BodyPresentationMaker></BodyPresentationMaker>
    </div>
  );

}

export default App

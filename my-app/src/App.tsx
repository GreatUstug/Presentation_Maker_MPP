import {useState} from 'react';

import Header from './components/Header.tsx'
import ToolBar from './components/ToolBar.tsx'
import BodyPresentationMaker from './components/BodyPresentationMaker.tsx'
import styles from './components/styles/App.module.css'

import type { Presentation } from "./types/presentation.ts";
import type {ToolAction} from './components/ToolBar.tsx';

import {updatePresentationTitle} from "./utils/presentationUtils.ts";
import {addSlide, deleteSlide} from "./utils/slideUtils.ts";
import {updateSlideBackgroundToColor, clearSlideBackground, updateSlideBackgroundToGradient, updateSlideBackgroundToImage} from "./utils/slideBackground.ts"
import {addImageElement, addTextElement, deleteElement} from "./utils/contentSlideUtils.ts"

const now = Date.now();
const initPresentation: Presentation = {
  id: "presentation",
  title: "Old Title",
  slides: [
  {
    id: "slide-1",
    background: {
      type: "color",
      value: "#e6f7ff",
    },
    elements: [
      {
        id: "text-1",
        type: "text",
        content: "Кликни на этот текст!",
        fontFamily: "Arial",
        fontSize: 20,
        color: "#000000",
        x: 100,
        y: 80,
        width: 300,
        height: 50,
        date_created: now,
        date_updated: now,
      },
      {
        id: "img-1",
        type: "image",
        url: 'https://stock.adobe.com/ua/collections/qYJ3j5O3Zoos49d1c0qp80fAfk0H3dbc',
        source: "external",
        x: 450,
        y: 1000,
        width: 120,
        height: 120,
        date_created: now,
        date_updated: now,
      },
    ],
    date_created: now,
    date_updated: now,
  },
  {
    id: "slide-2",
    background: {
      type: "color",
      value: "#e6f7ff",
    },
    elements: [
      {
        id: "text-1",
        type: "text",
        content: "Кликни на этот текст!",
        fontFamily: "Arial",
        fontSize: 20,
        color: "#000000",
        x: 100,
        y: 80,
        width: 300,
        height: 50,
        date_created: now,
        date_updated: now,
      },
      {
        id: "img-1",
        type: "image",
        url: 'https://yandex.ru/images/search?family=yes&from=tabbar&img_url=https%3A%2F%2Fcs13.pikabu.ru%2Fpost_img%2F2023%2F08%2F09%2F1%2Fog_og_1691535385231484884.jpg&lr=41&pos=21&rpt=simage&text=url%20kitten%20photo',
        source: "external",
        x: 450,
        y: 1000,
        width: 120,
        height: 120,
        date_created: now,
        date_updated: now,
      },
    ],
    date_created: now,
    date_updated: now,
  },],
  history: { past: [], future: [] },
  currentIndex: 0,
  date_created: Date.now(),
  date_updated: Date.now(),
};

function App() {
  const [presentation, setPresentation] = useState<Presentation>(initPresentation);

  const handleSelectSlide = (index: number) => {
    setPresentation(prev => ({ ...prev, currentIndex: index }));
  }

  const handleTitleChange = (newTitle: string) => {
    const newPresentation = updatePresentationTitle(presentation, newTitle);
    setPresentation(newPresentation);
  }

  const handleAction = (action: ToolAction) => {
    switch (action) {
      case "add":
        const {updatedPresentation: newPresentationAdd, command: addCommand} = addSlide(presentation);
        setPresentation(newPresentationAdd);
        console.log('Add command:', addCommand);
        break;
      case "delete":
        const currentSlide = presentation.slides[presentation.currentIndex];
        if (currentSlide) {
          const result = deleteSlide(presentation, currentSlide.id);
          if (result) {
            setPresentation(result.updatedPresentation);
            console.log('Delete command:', result.command);
          }
        }
        break;
      case "editBackground":
        const currEditSlide = presentation.slides[presentation.currentIndex];
        if (currEditSlide) {
          const type = prompt("Выберите тип фона: color, image, gradient, clear")?.trim().toLowerCase();
          if (!type) return;

          let result;

          switch (type) {
            case "color":
              const color = prompt("Введите цвет (HEX или RGB):", "#ffffff");
              if (color) result = updateSlideBackgroundToColor(currEditSlide, color);
              break;
            case 'image':
              const url = prompt("Введите URL изображения:");
              if (url) result = updateSlideBackgroundToImage(currEditSlide, url);
              break;
            case 'gradient':
              const gradient = prompt("Введите цвета через запятую", "#ff0000,#00ff00");
              if (gradient) {
                const colors = gradient.split(',').map(c => c.trim());
                result = updateSlideBackgroundToGradient(currEditSlide, colors);
              }
              break;
            case 'clear':
              result = clearSlideBackground(currEditSlide);
              break;

            default:
              console.error("Неизвестный тип фона");
              return;
          }
          if (result) {
            const updatedSlides = [...presentation.slides];
            const slideIndex = presentation.slides.findIndex(s => s.id === currEditSlide.id);
            if (slideIndex >= 0) {
              updatedSlides[slideIndex] = result.updatedSlide;

              const updatedPresentation: Presentation = {
                ...presentation,
                slides: updatedSlides,
                date_updated: now,
              };

              setPresentation(updatedPresentation);
              console.log('Updated presentation:', updatedPresentation);
            }
          }
          break;
        }
      case "addText":
        const currentText = presentation.slides[presentation.currentIndex];
        if (currentText) {
            const {updatedSlide, command} = addTextElement(currentText, 100, 300);
            const updatedSlides = [...presentation.slides];
            const slideIndex = presentation.slides.findIndex(s => s.id === currentText.id);
            updatedSlides[slideIndex] = updatedSlide;
            const updatedPresentation: Presentation = {
              ...presentation,
              slides: updatedSlides,
              date_updated: now,
            };

            setPresentation(updatedPresentation);
            console.log('Add text command:', command);
          }
        break;
      case "addImage":
        const currentImage = presentation.slides[presentation.currentIndex];
        const imageUrl = prompt("Введите ссылку на изображение")
        if (currentImage && imageUrl) {
            const {updatedSlide, command} = addImageElement(currentImage, imageUrl, "external", 200, 200);
            const updatedSlides = [...presentation.slides];
            const slideIndex = presentation.slides.findIndex(s => s.id === currentImage.id);
            updatedSlides[slideIndex] = updatedSlide;
            const updatedPresentation: Presentation = {
              ...presentation,
              slides: updatedSlides,
              date_updated: now,
            };

            setPresentation(updatedPresentation);
            console.log('Add image command:', command);
        }
        break;
      case "deleteElement":
        const currSlideDel = presentation.slides[presentation.currentIndex];
        if (currSlideDel && currSlideDel.elements.length > 0) {
          const elementId = currSlideDel.elements[currSlideDel.elements.length - 1].id;
          const result = deleteElement(currSlideDel, elementId);
          if (result) {
            const updatedSlides = [...presentation.slides];
            const slideIndex = presentation.slides.findIndex(s => s.id === currSlideDel.id);
            updatedSlides[slideIndex] = result.updatedSlide;
            const updatedPresentation: Presentation = {
              ...presentation,
              slides: updatedSlides,
              date_updated: now,
            }

            setPresentation(updatedPresentation);
            console.log('Delete Element command:', result.command);
          }
        }
        break;
    }
  }

  return (
    <div className={styles.app}>
      <Header title={presentation.title}
              onTitleChange={handleTitleChange}
      ></Header>
      <ToolBar onAction={handleAction}></ToolBar>
      <BodyPresentationMaker
        Slides={presentation.slides}
        CurrentIndex={presentation.currentIndex}
        onSelectSlide={handleSelectSlide}
      ></BodyPresentationMaker>
    </div>
  );

}

export default App

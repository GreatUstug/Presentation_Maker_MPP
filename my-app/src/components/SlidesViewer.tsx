// SlidesViewer.tsx
import { useState } from 'react';
import ViewerSlideShow from './ViewerSlideShow.tsx';
import styles from './styles/SlidesViewer.module.css'; // Убедись, что путь правильный
import type { Slide, Slides } from "../types/slides.ts";

interface SlidesViewerProps {
  slides: Slides;
  currentIndex: number;
  onSelectSlide: (index: number) => void;
  onSlideOrderChange: (newSlides: Slides) => void;
}

function SlidesViewer({ slides, currentIndex, onSelectSlide, onSlideOrderChange }: SlidesViewerProps) {
  // const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  //
  // const handleDragStart = (index: number) => {
  //   setDraggingIndex(index);
  // };
  //
  // const handleDragOver = (index: number) => {
  //   // console.log('Dragging over:', index);
  // };
  //
  // const handleDrop = (fromIndex: number, toIndex: number) => {
  //   if (fromIndex === toIndex) return;
  //
  //   const newSlides = [...slides];
  //   const [movedSlide] = newSlides.splice(fromIndex, 1);
  //   // ВАЖНО: Учитываем сдвиг индекса после splice
  //   const adjustedToIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
  //   newSlides.splice(adjustedToIndex, 0, movedSlide);
  //
  //   onSlideOrderChange(newSlides);
  //   setDraggingIndex(null);
  // };

  return (
    <div className={styles.SlidesViewer}>
      {slides.map((slide: Slide, index) => (
        <ViewerSlideShow
          key={slide.id}
          slide={slide}
          index={index}
          currentIndex={currentIndex}
          onSelectSlide={onSelectSlide}
          // onDragStart={handleDragStart}
          // onDragOver={handleDragOver}
          // onDrop={handleDrop}
          // isDragging={draggingIndex === index}
        />
      ))}
    </div>
  );
}

export default SlidesViewer;
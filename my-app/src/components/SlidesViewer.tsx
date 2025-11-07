// SlidesViewer.tsx
import { useState, useRef } from 'react';
import ViewerSlideShow from './ViewerSlideShow.tsx';
import styles from './styles/SlidesViewer.module.css';
import type { Slide, Slides } from "../types/slides.ts";

interface SlidesViewerProps {
  slides: Slides;
  currentIndex: number;
  onSelectSlide: (index: number) => void;
  onSlideOrderChange: (newSlides: Slides) => void;
}

function SlidesViewer({ slides, currentIndex, onSelectSlide, onSlideOrderChange }: SlidesViewerProps) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (index: number) => {
    setDraggingIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

// В SlidesViewer.tsx - улучшенная handleDrop
  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();

    if (draggingIndex === null || draggingIndex === toIndex) {
      setDraggingIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newSlides = [...slides];
    const [movedSlide] = newSlides.splice(draggingIndex, 1);

    // Правильный расчет целевого индекса
    let adjustedToIndex = toIndex;
    if (draggingIndex < toIndex) {
      adjustedToIndex = toIndex;
    }

    newSlides.splice(adjustedToIndex, 0, movedSlide);
    onSlideOrderChange(newSlides);

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className={styles.SlidesViewer} ref={containerRef}>
      <h3 className={styles.viewerTitle}>Слайды</h3>
      {slides.map((slide: Slide, index) => (
        <ViewerSlideShow
          key={slide.id}
          slide={slide}
          index={index}
          currentIndex={currentIndex}
          onSelectSlide={onSelectSlide}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onDragEnd={handleDragEnd}
          isDragging={draggingIndex === index}
          isDragOver={dragOverIndex === index}
          isDropAllowed={draggingIndex !== null && draggingIndex !== index}
        />
      ))}
    </div>
  );
}

export default SlidesViewer;
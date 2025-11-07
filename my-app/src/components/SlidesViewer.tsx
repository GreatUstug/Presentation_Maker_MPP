// SlidesViewer.tsx
import { useState, useRef } from 'react';
import ViewerSlideShow from './ViewerSlideShow.tsx';
import styles from './styles/SlidesViewer.module.css';
import type { Slide, Slides, SlideSelection } from "../types/slides.ts";

interface SlidesViewerProps {
  slides: Slides;
  currentIndex: number;
  onSelectSlide: (index: number, isMultiSelect?: boolean) => void;
  onSlideOrderChange: (newSlides: Slides) => void;
  slideSelection: SlideSelection;
}

function SlidesViewer({
                        slides,
                        currentIndex,
                        onSelectSlide,
                        onSlideOrderChange,
                        slideSelection
                      }: SlidesViewerProps) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (index: number) => {
    setDraggingIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggingIndex === null) return;
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();

    if (draggingIndex === null) {
      setDraggingIndex(null);
      setDragOverIndex(null);
      return;
    }

    // Если есть выделенные слайды, перемещаем их все
    if (slideSelection.slideIds.length > 1) {
      moveMultipleSlides(toIndex);
    } else {
      // Иначе перемещаем один слайд
      moveSingleSlide(draggingIndex, toIndex);
    }

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const moveSingleSlide = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    const newSlides = [...slides];
    const [movedSlide] = newSlides.splice(fromIndex, 1);

    // Корректируем целевой индекс
    let adjustedToIndex = toIndex;
    if (fromIndex < toIndex) {
      adjustedToIndex = toIndex;
    }

    newSlides.splice(adjustedToIndex, 0, movedSlide);
    onSlideOrderChange(newSlides);
  };

  const moveMultipleSlides = (toIndex: number) => {
    const selectedIndexes = slideSelection.slideIds
      .map(id => slides.findIndex(slide => slide.id === id))
      .sort((a, b) => a - b);

    if (selectedIndexes.length === 0) return;

    const newSlides = [...slides];

    // Извлекаем все выделенные слайды
    const movedSlides = [];
    let offset = 0;
    for (const index of selectedIndexes) {
      const [slide] = newSlides.splice(index - offset, 1);
      movedSlides.push(slide);
      offset++;
    }

    // Корректируем целевую позицию с учетом удаленных слайдов
    let adjustedToIndex = toIndex;
    for (const index of selectedIndexes) {
      if (index < toIndex) {
        adjustedToIndex--;
      }
    }

    // Вставляем слайды в новую позицию
    newSlides.splice(adjustedToIndex, 0, ...movedSlides);
    onSlideOrderChange(newSlides);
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
          isDropAllowed={draggingIndex !== null}
          isSelected={slideSelection.slideIds.includes(slide.id)}
          selectedSlideIds={slideSelection.slideIds} // Передаем массив ID выделенных слайдов
        />
      ))}
    </div>
  );
}

export default SlidesViewer;
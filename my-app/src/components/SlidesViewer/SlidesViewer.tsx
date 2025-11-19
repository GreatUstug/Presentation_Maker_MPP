
import { useState, useRef } from 'react';
import ViewerSlideShow from '../ViewerSlideShow/ViewerSlideShow.tsx';
import styles from './SlidesViewer.module.css';
import type { Slide, Slides, SlideSelection } from "../../types/slides.ts";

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
                        slideSelection,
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

    if (slideSelection.slideIds.length > 1) {
      moveMultipleSlides(toIndex);
    } else {
      moveSingleSlide(draggingIndex, toIndex);
    }

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const moveSingleSlide = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    const newSlides = [...slides];
    const [movedSlide] = newSlides.splice(fromIndex, 1);

    const adjustedToIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
    newSlides.splice(adjustedToIndex, 0, movedSlide);

    onSlideOrderChange(newSlides);
  };

  const moveMultipleSlides = (toIndex: number) => {
    const selectedIndexes = slideSelection.slideIds
      .map(id => slides.findIndex(slide => slide.id === id))
      .sort((a, b) => a - b);

    if (selectedIndexes.length === 0) return;

    const newSlides = [...slides];
    const movedSlides = [];

    // Удаляем выбранные слайды с конца, чтобы не сбивать индексы
    for (let i = selectedIndexes.length - 1; i >= 0; i--) {
      const index = selectedIndexes[i];
      const [slide] = newSlides.splice(index, 1);
      movedSlides.unshift(slide); // Сохраняем в исходном порядке
    }

    let adjustedToIndex = toIndex;

    const slidesBeforeTarget = selectedIndexes.filter(index => index < toIndex).length;
    adjustedToIndex -= slidesBeforeTarget;

    adjustedToIndex = Math.min(adjustedToIndex, newSlides.length);

    newSlides.splice(adjustedToIndex, 0, ...movedSlides);
    onSlideOrderChange(newSlides);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
    setDragOverIndex(null);
  };


  const handleContainerDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggingIndex === null) return;

    const targetIndex = slides.length; // Индекс после последнего слайда

    if (slideSelection.slideIds.length > 1) {
      moveMultipleSlides(targetIndex);
    } else {
      moveSingleSlide(draggingIndex, targetIndex);
    }

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverIndex(slides.length); // Устанавливаем специальное значение для индикации drop в конец
  };

  return (
    <div
      className={styles.SlidesViewer}
      ref={containerRef}
      onDrop={handleContainerDrop}
      onDragOver={handleContainerDragOver}
    >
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
          selectedSlideIds={slideSelection.slideIds}
        />
      ))}
      {dragOverIndex === slides.length && (
        <div className={styles.placeholder}>Перетащите сюда для перемещения в конец</div>
      )}
    </div>
  );
}

export default SlidesViewer;
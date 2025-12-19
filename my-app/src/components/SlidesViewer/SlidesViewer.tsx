import { useState, useRef } from 'react';
import ViewerSlideShow from '../ViewerSlideShow/ViewerSlideShow.tsx';
import styles from './SlidesViewer.module.css';
import { useAppSelector } from '../../store/hooks';
import { usePresentation } from '../../hooks/usePresentation';

function SlidesViewer() {
  // Используем хук usePresentation для получения обработчиков
  const {
    handleSelectSlide,
    handleSlideOrderChange
  } = usePresentation();

  // Получаем состояние из Redux
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const selectionState = useAppSelector((state) => state.selection);

  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentIndex = slidesState.slideOrder.findIndex(id => id === presentationState.currentSlideId);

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

    if (selectionState.selectedSlideIds.length > 1) {
      moveMultipleSlides(toIndex);
    } else {
      moveSingleSlide(draggingIndex, toIndex);
    }

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const moveSingleSlide = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    const newSlides = [...slidesState.slides];
    const [movedSlide] = newSlides.splice(fromIndex, 1);

    const adjustedToIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
    newSlides.splice(adjustedToIndex, 0, movedSlide);

    handleSlideOrderChange(newSlides);
  };

  const moveMultipleSlides = (toIndex: number) => {
    const selectedIndexes = selectionState.selectedSlideIds
      .map(id => slidesState.slides.findIndex(slide => slide.id === id))
      .sort((a, b) => a - b);

    if (selectedIndexes.length === 0) return;

    const newSlides = [...slidesState.slides];
    const movedSlides = [];

    // Удаляем выбранные слайды с конца, чтобы не сбивать индексы
    for (let i = selectedIndexes.length - 1; i >= 0; i--) {
      const index = selectedIndexes[i];
      const [slide] = newSlides.splice(index, 1);
      movedSlides.unshift(slide);
    }

    let adjustedToIndex = toIndex;

    const slidesBeforeTarget = selectedIndexes.filter(index => index < toIndex).length;
    adjustedToIndex -= slidesBeforeTarget;

    adjustedToIndex = Math.min(adjustedToIndex, newSlides.length);

    newSlides.splice(adjustedToIndex, 0, ...movedSlides);
    handleSlideOrderChange(newSlides);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleContainerDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggingIndex === null) return;

    const targetIndex = slidesState.slides.length;

    if (selectionState.selectedSlideIds.length > 1) {
      moveMultipleSlides(targetIndex);
    } else {
      moveSingleSlide(draggingIndex, targetIndex);
    }

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverIndex(slidesState.slides.length);
  };

  return (
    <div
      className={styles.SlidesViewer}
      ref={containerRef}
      onDrop={handleContainerDrop}
      onDragOver={handleContainerDragOver}
    >
      <h3 className={styles.viewerTitle}>Слайды</h3>
      {slidesState.slides.map((slide, index) => (
        <ViewerSlideShow
          key={slide.id}
          index={index}
        />
      ))}
      {dragOverIndex === slidesState.slides.length && (
        <div className={styles.placeholder}>Перетащите сюда для перемещения в конец</div>
      )}
    </div>
  );
}

export default SlidesViewer;
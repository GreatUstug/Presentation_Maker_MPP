import React, { useState, useRef, useCallback } from 'react';
import ViewerSlideShow from '../ViewerSlideShow/ViewerSlideShow.tsx';
import styles from './SlidesViewer.module.css';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { usePresentation } from '../../hooks/usePresentation';
import { selectSlides } from '../../store/slices/selectionSlice';
import { updateAllSlides, reorderSlides } from '../../store/slices/slidesSlice';
import { setCurrentSlideId } from '../../store/slices/presentationSlice';

function SlidesViewer() {
  const dispatch = useAppDispatch();
  const { handleSlideOrderChange } = usePresentation();

  // Получаем состояние из Redux
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const selectionState = useAppSelector((state) => state.selection);

  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentIndex = slidesState.slideOrder.findIndex(id => id === presentationState.currentSlideId);

  const handleDragStart = useCallback((index: number) => {
    setDraggingIndex(index);
    setIsDragging(true);

    // Если слайд не выделен, выделяем его
    const slideId = slidesState.slideOrder[index];
    if (slideId && !selectionState.selectedSlideIds.includes(slideId)) {
      dispatch(selectSlides({
        slideIds: [slideId],
        clearOthers: true
      }));
    }
  }, [dispatch, slidesState.slideOrder, selectionState.selectedSlideIds]);

  const handleDragEnd = useCallback(() => {
    setDraggingIndex(null);
    setDragOverIndex(null);
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggingIndex === null) return;

    // Получаем данные о перетаскивании
    const isMultiDrag = e.dataTransfer.types.includes('is-multi-drag') &&
      e.dataTransfer.getData('is-multi-drag') === 'true';

    // Если перетаскиваем несколько слайдов, не позволяем поместить на один из них
    if (isMultiDrag) {
      const selectedSlideIds = JSON.parse(e.dataTransfer.getData('selected-slides') || '[]');
      const targetSlideId = slidesState.slideOrder[index];

      if (selectedSlideIds.includes(targetSlideId)) {
        setDragOverIndex(null);
        return;
      }
    }

    setDragOverIndex(index);
  }, [draggingIndex, slidesState.slideOrder]);

  const handleDrop = useCallback((e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggingIndex === null) {
      handleDragEnd();
      return;
    }

    // Получаем данные о перетаскивании
    const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
    const isMultiDrag = e.dataTransfer.getData('is-multi-drag') === 'true';

    if (isMultiDrag) {
      // Перетаскивание нескольких слайдов
      moveMultipleSlides(toIndex);
    } else {
      // Перетаскивание одного слайда
      moveSingleSlide(draggedIndex, toIndex);
    }

    handleDragEnd();
  }, [draggingIndex, handleDragEnd]);

  const moveSingleSlide = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    const newSlides = [...slidesState.slides];
    const newOrder = [...slidesState.slideOrder];

    // Перемещаем слайд в массиве slides
    const [movedSlide] = newSlides.splice(fromIndex, 1);
    const adjustedToIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
    newSlides.splice(adjustedToIndex, 0, movedSlide);

    // Перемещаем ID в slideOrder
    const [movedId] = newOrder.splice(fromIndex, 1);
    newOrder.splice(adjustedToIndex, 0, movedId);

    // Обновляем состояние
    dispatch(updateAllSlides(newSlides));
    dispatch(reorderSlides(newOrder));

    // Если перемещаемый слайд был текущим, обновляем currentSlideId
    if (presentationState.currentSlideId === movedId) {
      const newCurrentIndex = newOrder.indexOf(movedId);
      dispatch(setCurrentSlideId(movedId));
    }
  }, [dispatch, slidesState.slides, slidesState.slideOrder, presentationState.currentSlideId]);

  const moveMultipleSlides = useCallback((toIndex: number) => {
    if (selectionState.selectedSlideIds.length === 0) return;

    const newSlides = [...slidesState.slides];
    const newOrder = [...slidesState.slideOrder];

    // Получаем индексы выбранных слайдов
    const selectedIndexes = selectionState.selectedSlideIds
      .map(id => slidesState.slides.findIndex(slide => slide.id === id))
      .sort((a, b) => a - b);

    if (selectedIndexes.length === 0) return;

    const movedSlides = [];
    const movedIds = [];

    // Удаляем выбранные слайды с конца, чтобы не сбивать индексы
    for (let i = selectedIndexes.length - 1; i >= 0; i--) {
      const index = selectedIndexes[i];
      const [slide] = newSlides.splice(index, 1);
      const [id] = newOrder.splice(index, 1);
      movedSlides.unshift(slide);
      movedIds.unshift(id);
    }

    let adjustedToIndex = toIndex;

    // Корректируем целевой индекс
    const slidesBeforeTarget = selectedIndexes.filter(index => index < toIndex).length;
    adjustedToIndex -= slidesBeforeTarget;
    adjustedToIndex = Math.max(0, Math.min(adjustedToIndex, newSlides.length));

    // Вставляем слайды на новую позицию
    newSlides.splice(adjustedToIndex, 0, ...movedSlides);
    newOrder.splice(adjustedToIndex, 0, ...movedIds);

    // Обновляем состояние
    dispatch(updateAllSlides(newSlides));
    dispatch(reorderSlides(newOrder));

    // Если текущий слайд был среди перемещенных, обновляем его позицию
    if (presentationState.currentSlideId && movedIds.includes(presentationState.currentSlideId)) {
      dispatch(setCurrentSlideId(presentationState.currentSlideId));
    }
  }, [dispatch, slidesState.slides, slidesState.slideOrder, selectionState.selectedSlideIds, presentationState.currentSlideId]);

  const handleContainerDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';

    // Устанавливаем dragOverIndex на последний элемент
    setDragOverIndex(slidesState.slides.length);
  }, [slidesState.slides.length]);

  const handleContainerDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggingIndex === null) {
      handleDragEnd();
      return;
    }

    const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
    const isMultiDrag = e.dataTransfer.getData('is-multi-drag') === 'true';
    const targetIndex = slidesState.slides.length;

    if (isMultiDrag) {
      moveMultipleSlides(targetIndex);
    } else {
      moveSingleSlide(draggedIndex, targetIndex);
    }

    handleDragEnd();
  }, [draggingIndex, slidesState.slides.length, moveMultipleSlides, moveSingleSlide, handleDragEnd]);

  return (
    <div
      className={styles.SlidesViewer}
      ref={containerRef}
      onDragOver={handleContainerDragOver}
      onDrop={handleContainerDrop}
    >
      <h3 className={styles.viewerTitle}>Слайды</h3>

      {slidesState.slides.map((slide, index) => (
        <React.Fragment key={slide.id}>
          {/* Линия вставки перед слайдом */}
          {dragOverIndex === index && draggingIndex !== index && (
            <div className={styles.insertLineBefore} />
          )}

          <ViewerSlideShow
            index={index}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />

          {/* Линия вставки после слайда */}
          {dragOverIndex === index + 1 && draggingIndex !== index && (
            <div className={styles.insertLineAfter} />
          )}
        </React.Fragment>
      ))}

      {/* Место для перетаскивания в конец */}
      {dragOverIndex === slidesState.slides.length && (
        <div className={styles.placeholder}>
          Перетащите сюда для перемещения в конец
        </div>
      )}
    </div>
  );
}

export default SlidesViewer;
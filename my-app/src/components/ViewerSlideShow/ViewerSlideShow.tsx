import React, { useRef } from 'react';
import styles from "./ViewerSlideShow.module.css";
import SlideRenderer from '../SlideRenderer/SlideRenderer';
import { useAppSelector } from '../../store/hooks';
import { usePresentation } from '../../hooks/usePresentation';

interface ViewerSlideShowProps {
  index: number;
}

function ViewerSlideShow({ index }: ViewerSlideShowProps) {
  const { handleSelectSlide } = usePresentation();

  // Получаем состояние из Redux
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const selectionState = useAppSelector((state) => state.selection);
  const elementsState = useAppSelector((state) => state.elements);

  // Получаем ID слайда по порядку из slideOrder
  const slideId = slidesState.slideOrder[index];

  if (!slideId) {
    console.warn(`Slide ID not found at index ${index}`);
    return (
      <div className={`${styles.viewerSlideShow} ${styles.empty}`}>
        <div className={styles.emptyMessage}>Слайд {index + 1} не найден</div>
      </div>
    );
  }

  // Находим слайд по ID
  const slide = slidesState.slides.find(s => s.id === slideId);

  if (!slide) {
    console.warn(`Slide not found: ${slideId}`);
    return (
      <div className={`${styles.viewerSlideShow} ${styles.empty}`}>
        <div className={styles.emptyMessage}>Слайд {index + 1} не найден</div>
      </div>
    );
  }

  // Получаем элементы для этого слайда
  const elements = elementsState.elementsBySlide[slideId] || [];

  // Создаем полный слайд с элементами
  const fullSlide = {
    ...slide,
    elements: elements
  };

  const currentSlideId = presentationState.currentSlideId;
  const isSelected = selectionState.selectedSlideIds.includes(slideId);
  const isCurrent = slideId === currentSlideId;

  const dragRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isMultiSelect = e.ctrlKey || e.metaKey;
    handleSelectSlide(index, isMultiSelect);
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);

    if (dragRef.current) {
      dragRef.current.style.opacity = '0.5';
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (dragRef.current) {
      dragRef.current.style.opacity = '1';
    }
    setIsDragging(false);
    setIsDragOver(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    // Логика перемещения обрабатывается в SlidesViewer
  };

  return (
    <div
      ref={dragRef}
      className={`${styles.viewerSlideShow} 
        ${isCurrent ? styles.currSlide : ''} 
        ${isDragging ? styles.dragging : ''} 
        ${isDragOver ? styles.dragOver : ''}
        ${isSelected ? styles.selected : ''}`}
      onClick={handleClick}
      draggable={true}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.slideHeader}>
        <div className={styles.viewerSlideShowNum}>
          {index + 1}
          {isSelected && selectionState.selectedSlideIds.length > 1 && (
            <span className={styles.selectionBadge}>
              {selectionState.selectedSlideIds.indexOf(slideId) + 1}
            </span>
          )}
        </div>

        <div className={styles.dragHandle} title="Перетащите для изменения порядка">
          ⋮⋮
        </div>
      </div>

      <div className={styles.slidePreview}>
        <SlideRenderer
          slide={fullSlide}
          scale={0.40}
          interactive={false}
          showSlideNumber={false}
          className={styles.slideRenderer}
        />
      </div>
    </div>
  );
}

export default ViewerSlideShow;
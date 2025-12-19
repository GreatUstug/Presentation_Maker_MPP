import React, { useRef } from 'react';
import styles from "./ViewerSlideShow.module.css";
import SlideRenderer from '../SlideRenderer/SlideRenderer';
import { useAppSelector } from '../../store/hooks';
import { usePresentation } from '../../hooks/usePresentation';

interface ViewerSlideShowProps {
  index: number;
}

function ViewerSlideShow({ index }: ViewerSlideShowProps) {
  // Используем хук usePresentation для получения обработчиков
  const {
    handleSelectSlide
  } = usePresentation();

  // Получаем состояние из Redux
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const selectionState = useAppSelector((state) => state.selection);

  const slide = slidesState.slides[index];
  const currentIndex = slidesState.slideOrder.findIndex(id => id === presentationState.currentSlideId);
  const isSelected = selectionState.selectedSlideIds.includes(slide.id);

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
        ${index === currentIndex ? styles.currSlide : ''} 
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
              {selectionState.selectedSlideIds.indexOf(slide.id) + 1}
            </span>
          )}
        </div>

        <div className={styles.dragHandle} title="Перетащите для изменения порядка">
          ⋮⋮
        </div>
      </div>

      <div className={styles.slidePreview}>
        <SlideRenderer
          slide={slide}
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
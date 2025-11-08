// ViewerSlideShow.tsx
import { React, useRef } from 'react';
import styles from "./styles/ViewerSlideShow.module.css";
import type { Slide } from "../types/slides.ts";
import SlideRenderer from './SlideRenderer';

interface ViewerSlideShowProps {
  slide: Slide;
  index: number;
  currentIndex: number;
  onSelectSlide: (index: number, isMultiSelect?: boolean) => void;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  isDragOver: boolean;
  isDropAllowed: boolean;
  isSelected: boolean;
  selectedSlideIds: string[]; // Добавляем этот пропс
}

function ViewerSlideShow({
                           slide,
                           index,
                           currentIndex,
                           onSelectSlide,
                           onDragStart,
                           onDragOver,
                           onDragLeave,
                           onDrop,
                           onDragEnd,
                           isDragging,
                           isDragOver,
                           isDropAllowed,
                           isSelected,
                           selectedSlideIds // Получаем пропс
                         }: ViewerSlideShowProps) {
  const dragRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isMultiSelect = e.ctrlKey || e.metaKey;
    onSelectSlide(index, isMultiSelect);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      onDragStart(index);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';

    if (dragRef.current) {
      dragRef.current.style.opacity = '0.5';
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (dragRef.current) {
      dragRef.current.style.opacity = '1';
    }
    onDragEnd();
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
      onMouseDown={handleMouseDown}
      draggable={true}
      onDragStart={handleDragStart}
      onDragOver={(e) => isDropAllowed && onDragOver(e, index)}
      onDragLeave={onDragLeave}
      onDrop={(e) => isDropAllowed && onDrop(e, index)}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.viewerSlideShowNum}>
        {index + 1}
        {isSelected && selectedSlideIds.length > 1 && (
          <span className={styles.selectionBadge}>
            {selectedSlideIds.indexOf(slide.id) + 1}
          </span>
        )}
      </div>

      <div className={styles.dragHandle} title="Перетащите для изменения порядка">
        ⋮⋮
      </div>

      <SlideRenderer
        slide={slide}
        scale={0.2}
        interactive={false}
        showSlideNumber={false}
        className={styles.slideRenderer}
      />
    </div>
  );
}

export default ViewerSlideShow;
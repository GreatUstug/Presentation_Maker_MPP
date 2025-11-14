// ViewerSlideShow.tsx (исправленный)
import React, { useRef } from 'react';
import styles from "./ViewerSlideShow.module.css";
import type { Slide } from "../../types/slides.ts";
import SlideRenderer from '../SlideRenderer/SlideRenderer';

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
  selectedSlideIds: string[];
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
                           selectedSlideIds,
                         }: ViewerSlideShowProps) {
  const dragRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isMultiSelect = e.ctrlKey || e.metaKey;
    onSelectSlide(index, isMultiSelect);
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    onDragStart(index);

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
      draggable={true}
      onDragStart={handleDragStart}
      onDragOver={(e) => isDropAllowed && onDragOver(e, index)}
      onDragLeave={onDragLeave}
      onDrop={(e) => isDropAllowed && onDrop(e, index)}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.slideHeader}>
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
      </div>

      <div className={styles.slidePreview}>
        <SlideRenderer
          slide={slide}
          scale={0.40} // Уменьшенный масштаб для лучшего отображения
          interactive={false}
          showSlideNumber={false}
          className={styles.slideRenderer}
        />
      </div>
    </div>
  );
}

export default ViewerSlideShow;
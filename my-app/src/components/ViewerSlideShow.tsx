// ViewerSlideShow.tsx
import { useRef } from 'react';
import styles from "./styles/ViewerSlideShow.module.css";
import type { Slide } from "../types/slides.ts";
import SlideRenderer from './SlideRenderer';

interface ViewerSlideShowProps {
  slide: Slide;
  index: number;
  currentIndex: number;
  onSelectSlide: (index: number) => void;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  isDragOver: boolean;
  isDropAllowed: boolean;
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
                           isDropAllowed
                         }: ViewerSlideShowProps) {
  const dragRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    onSelectSlide(index);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Начинаем перетаскивание только при зажатой левой кнопке мыши
    if (e.button === 0) {
      onDragStart(index);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';

    // Добавляем визуальную обратную связь
    if (dragRef.current) {
      dragRef.current.style.opacity = '0.5';
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // Восстанавливаем нормальный вид
    if (dragRef.current) {
      dragRef.current.style.opacity = '1';
    }
    onDragEnd();
  };

  return (
    <div
      ref={dragRef}
      className={`${styles.viewerSlideShow} ${index === currentIndex ? styles.currSlide : ''} ${isDragging ? styles.dragging : ''} ${isDragOver ? styles.dragOver : ''}`}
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
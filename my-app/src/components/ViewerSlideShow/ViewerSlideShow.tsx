import React, { useRef, useState } from 'react';
import styles from "./ViewerSlideShow.module.css";
import SlideRenderer from '../SlideRenderer/SlideRenderer';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setCurrentSlideId } from '../../store/slices/presentationSlice';
import { selectSlides, clearElementSelection } from '../../store/slices/selectionSlice';

interface ViewerSlideShowProps {
  index: number;
  onDragStart?: (index: number) => void;
  onDragEnd?: () => void;
}

function ViewerSlideShow({ index, onDragStart, onDragEnd }: ViewerSlideShowProps) {
  const dispatch = useAppDispatch();

  // Получаем состояние из Redux
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const selectionState = useAppSelector((state) => state.selection);
  const elementsState = useAppSelector((state) => state.elements);

  // Получаем ID слайда по порядку из slideOrder
  const slideId = slidesState.slideOrder[index];

  // Состояние для перетаскивания
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);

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

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isMultiSelect = e.ctrlKey || e.metaKey || e.shiftKey;

    if (isMultiSelect) {
      // Для множественного выбора используем toggle
    } else {
      // Для одиночного выбора:
      // 1. Выделяем слайд
      dispatch(selectSlides({
        slideIds: [slideId],
        clearOthers: true
      }));

      // 2. Устанавливаем как текущий слайд
      dispatch(setCurrentSlideId(slideId));

      // 3. Очищаем выделение элементов
      dispatch(clearElementSelection());
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();

    // Устанавливаем данные для перетаскивания
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.setData('slide-id', slideId);
    e.dataTransfer.effectAllowed = 'move';

    // Добавляем данные о выбранных слайдах
    if (selectionState.selectedSlideIds.length > 1) {
      e.dataTransfer.setData('selected-slides', JSON.stringify(selectionState.selectedSlideIds));
      e.dataTransfer.setData('is-multi-drag', 'true');
    } else {
      e.dataTransfer.setData('is-multi-drag', 'false');
    }

    setIsDragging(true);

    // Уведомляем родительский компонент
    if (onDragStart) {
      onDragStart(index);
    }

    // Визуальный эффект
    if (dragRef.current) {
      dragRef.current.style.opacity = '0.5';
    }

    // Устанавливаем изображение для перетаскивания (опционально)
    const dragImage = dragRef.current?.cloneNode(true) as HTMLElement;
    if (dragImage) {
      dragImage.style.width = '200px';
      dragImage.style.height = '150px';
      dragImage.style.position = 'fixed';
      dragImage.style.top = '-1000px';
      document.body.appendChild(dragImage);
      e.dataTransfer.setDragImage(dragImage, 100, 75);
      setTimeout(() => document.body.removeChild(dragImage), 0);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.stopPropagation();

    if (dragRef.current) {
      dragRef.current.style.opacity = '1';
    }
    setIsDragging(false);

    // Уведомляем родительский компонент
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Получаем данные о перетаскиваемом слайде
    const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
    const isMultiDrag = e.dataTransfer.getData('is-multi-drag') === 'true';

    if (draggedIndex !== undefined && draggedIndex !== index) {
      // Уведомляем родительский компонент о перетаскивании
      // Реальная логика перемещения будет в SlidesViewer
    }
  };

  // Определяем классы в зависимости от состояния
  const slideClasses = [
    styles.viewerSlideShow,
    isCurrent ? styles.currSlide : '',
    isDragging ? styles.dragging : '',
    isSelected ? styles.selected : ''
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={dragRef}
      className={slideClasses}
      onClick={handleClick}
      draggable={true}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      data-slide-id={slideId}
      data-index={index}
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

        <div
          className={styles.dragHandle}
          title="Перетащите для изменения порядка"
          onMouseDown={(e) => e.stopPropagation()}
        >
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
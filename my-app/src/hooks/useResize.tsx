// hooks/useResize.tsx
import { useState, useRef, useCallback } from 'react';
import type { SlideElement } from "../types/slideContent.ts";

interface UseResizeProps {
  onElementResize: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
  slideWidth: number;
  slideHeight: number;
}

type ResizeDirection = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

interface ResizeState {
  elementId: string;
  direction: ResizeDirection;
  startX: number;
  startY: number;
  elementStartX: number;
  elementStartY: number;
  elementStartWidth: number;
  elementStartHeight: number;
  aspectRatio: number;
  minWidthReached: boolean;
  minHeightReached: boolean;
  isFlippedX: boolean;
  isFlippedY: boolean;
}

export function useResize({ onElementResize, slideWidth, slideHeight }: UseResizeProps) {
  const [isResizing, setIsResizing] = useState(false);
  const [resizingElementId, setResizingElementId] = useState<string | null>(null);
  const [currentResizeDirection, setCurrentResizeDirection] = useState<ResizeDirection | null>(null);

  const resizeStateRef = useRef<ResizeState | null>(null);

  // Функция для получения курсора по направлению
  const getCursorForDirection = useCallback((direction: ResizeDirection): string => {
    switch (direction) {
      case 'top-left': return 'nw-resize';
      case 'top-right': return 'ne-resize';
      case 'bottom-left': return 'sw-resize';
      case 'bottom-right': return 'se-resize';
      default: return 'auto';
    }
  }, []);

  const checkBoundaries = useCallback((
    x: number,
    y: number,
    width: number,
    height: number,
    minWidth: number = 10,
    minHeight: number = 10
  ) => {
    let newX = Math.max(0, x);
    let newY = Math.max(0, y);
    let newWidth = Math.max(minWidth, width);
    let newHeight = Math.max(minHeight, height);

    // Проверка правой границы
    if (newX + newWidth > slideWidth) {
      newWidth = slideWidth - newX;
    }

    // Проверка нижней границы
    if (newY + newHeight > slideHeight) {
      newHeight = slideHeight - newY;
    }

    // Проверка минимальных размеров
    newWidth = Math.max(minWidth, newWidth);
    newHeight = Math.max(minHeight, newHeight);

    return { x: newX, y: newY, width: newWidth, height: newHeight };
  }, [slideWidth, slideHeight]);

  const handleResizeStart = useCallback((
    e: React.MouseEvent,
    element: SlideElement,
    direction: ResizeDirection
  ) => {
    e.stopPropagation();
    e.preventDefault();

    setIsResizing(true);
    setResizingElementId(element.id);
    setCurrentResizeDirection(direction);

    const aspectRatio = element.width / element.height;

    resizeStateRef.current = {
      elementId: element.id,
      direction,
      startX: e.clientX,
      startY: e.clientY,
      elementStartX: element.x,
      elementStartY: element.y,
      elementStartWidth: element.width,
      elementStartHeight: element.height,
      aspectRatio,
      minWidthReached: false,
      minHeightReached: false,
      isFlippedX: false,
      isFlippedY: false
    };

    // Устанавливаем курсор для всего документа
    document.body.style.cursor = getCursorForDirection(direction);
    // Предотвращаем выделение текста
    document.body.style.userSelect = 'none';

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!resizeStateRef.current) return;

      const {
        elementId,
        direction,
        startX,
        startY,
        elementStartX,
        elementStartY,
        elementStartWidth,
        elementStartHeight,
        aspectRatio,
        minWidthReached,
        minHeightReached,
        isFlippedX,
        isFlippedY
      } = resizeStateRef.current;

      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let newX = elementStartX;
      let newY = elementStartY;
      let newWidth = elementStartWidth;
      let newHeight = elementStartHeight;

      let currentMinWidthReached = minWidthReached;
      let currentMinHeightReached = minHeightReached;
      let currentIsFlippedX = isFlippedX;
      let currentIsFlippedY = isFlippedY;

      // Для текстовых элементов устанавливаем минимальную высоту на основе размера шрифта
      let minHeight = 10;
      let minWidth = 10;

      if (element.type === 'text') {
        minHeight = element.fontSize + 8;
        minWidth = element.fontSize;
      }

      // Обработка разных направлений ресайза
      switch (direction) {
        case 'top-left':
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);

          // Проверяем, достигли ли минимального размера
          if (newWidth <= minWidth && !currentMinWidthReached) {
            currentMinWidthReached = true;
            currentIsFlippedX = !currentIsFlippedX;
          }
          if (newHeight <= minHeight && !currentMinHeightReached) {
            currentMinHeightReached = true;
            currentIsFlippedY = !currentIsFlippedY;
          }

          // Если отзеркалено, меняем логику перемещения
          if (currentIsFlippedX) {
            newX = elementStartX - (newWidth - elementStartWidth);
          } else {
            newX = elementStartX + (elementStartWidth - newWidth);
          }

          if (currentIsFlippedY) {
            newY = elementStartY - (newHeight - elementStartHeight);
          } else {
            newY = elementStartY + (elementStartHeight - newHeight);
          }
          break;

        case 'top-right':
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);

          if (newWidth <= minWidth && !currentMinWidthReached) {
            currentMinWidthReached = true;
            currentIsFlippedX = !currentIsFlippedX;
          }
          if (newHeight <= minHeight && !currentMinHeightReached) {
            currentMinHeightReached = true;
            currentIsFlippedY = !currentIsFlippedY;
          }

          if (currentIsFlippedX) {
            newX = elementStartX - (newWidth - elementStartWidth);
          }

          if (currentIsFlippedY) {
            newY = elementStartY - (newHeight - elementStartHeight);
          } else {
            newY = elementStartY + (elementStartHeight - newHeight);
          }
          break;

        case 'bottom-left':
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);

          if (newWidth <= minWidth && !currentMinWidthReached) {
            currentMinWidthReached = true;
            currentIsFlippedX = !currentIsFlippedX;
          }
          if (newHeight <= minHeight && !currentMinHeightReached) {
            currentMinHeightReached = true;
            currentIsFlippedY = !currentIsFlippedY;
          }

          if (currentIsFlippedX) {
            newX = elementStartX - (newWidth - elementStartWidth);
          } else {
            newX = elementStartX + (elementStartWidth - newWidth);
          }

          if (currentIsFlippedY) {
            newY = elementStartY - (newHeight - elementStartHeight);
          }
          break;

        case 'bottom-right':
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);

          if (newWidth <= minWidth && !currentMinWidthReached) {
            currentMinWidthReached = true;
            currentIsFlippedX = !currentIsFlippedX;
          }
          if (newHeight <= minHeight && !currentMinHeightReached) {
            currentMinHeightReached = true;
            currentIsFlippedY = !currentIsFlippedY;
          }

          if (currentIsFlippedX) {
            newX = elementStartX - (newWidth - elementStartWidth);
          }

          if (currentIsFlippedY) {
            newY = elementStartY - (newHeight - elementStartHeight);
          }
          break;
      }

      // Обновляем состояние ресайза
      resizeStateRef.current = {
        ...resizeStateRef.current,
        minWidthReached: currentMinWidthReached,
        minHeightReached: currentMinHeightReached,
        isFlippedX: currentIsFlippedX,
        isFlippedY: currentIsFlippedY
      };

      // Применяем проверку границ
      const bounded = checkBoundaries(newX, newY, newWidth, newHeight, minWidth, minHeight);
      newX = bounded.x;
      newY = bounded.y;
      newWidth = bounded.width;
      newHeight = bounded.height;

      // Для текстовых элементов сохраняем пропорции (Shift для свободного изменения)
      if (element.type === 'text' && !moveEvent.shiftKey) {
        const textAspectRatio = elementStartWidth / elementStartHeight;
        if (direction === 'top-left' || direction === 'bottom-right') {
          newHeight = newWidth / textAspectRatio;
          if (direction === 'top-left') {
            if (!currentIsFlippedY) {
              newY = elementStartY + (elementStartHeight - newHeight);
            }
          }
        } else if (direction === 'top-right' || direction === 'bottom-left') {
          newWidth = newHeight * textAspectRatio;
          if (direction === 'top-right') {
            if (!currentIsFlippedX) {
              newX = elementStartX + (elementStartWidth - newWidth);
            }
          } else if (direction === 'bottom-left') {
            if (!currentIsFlippedX) {
              newX = elementStartX + (elementStartWidth - newWidth);
            }
          }
        }

        // Повторно проверяем границы после изменения пропорций
        const rebounded = checkBoundaries(newX, newY, newWidth, newHeight, minWidth, minHeight);
        newX = rebounded.x;
        newY = rebounded.y;
        newWidth = rebounded.width;
        newHeight = rebounded.height;
      }

      // Для изображений сохраняем пропорции при зажатом Shift
      if (element.type === 'image' && moveEvent.shiftKey) {
        if (direction === 'top-left' || direction === 'bottom-right') {
          newHeight = newWidth / aspectRatio;
          if (direction === 'top-left') {
            if (!currentIsFlippedY) {
              newY = elementStartY + (elementStartHeight - newHeight);
            }
          }
        } else if (direction === 'top-right' || direction === 'bottom-left') {
          newWidth = newHeight * aspectRatio;
          if (direction === 'top-right') {
            if (!currentIsFlippedX) {
              newX = elementStartX + (elementStartWidth - newWidth);
            }
          } else if (direction === 'bottom-left') {
            if (!currentIsFlippedX) {
              newX = elementStartX + (elementStartWidth - newWidth);
            }
          }
        }

        // Повторно проверяем границы после изменения пропорций
        const rebounded = checkBoundaries(newX, newY, newWidth, newHeight, minWidth, minHeight);
        newX = rebounded.x;
        newY = rebounded.y;
        newWidth = rebounded.width;
        newHeight = rebounded.height;
      }

      onElementResize(elementId, newX, newY, newWidth, newHeight);
    };

    const handleMouseUp = () => {
      // Восстанавливаем стандартные стили
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';

      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      setIsResizing(false);
      setResizingElementId(null);
      setCurrentResizeDirection(null);
      resizeStateRef.current = null;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp, { once: true });
  }, [onElementResize, checkBoundaries, getCursorForDirection]);

  return {
    isResizing,
    resizingElementId,
    currentResizeDirection,
    handleResizeStart
  };
}
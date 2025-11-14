// hooks/useResize.tsx
import { useState, useRef, useCallback } from 'react';
import type { SlideElement } from "../types/slideContent.ts";

interface UseResizeProps {
  onElementResize: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
  slideWidth: number;
  slideHeight: number;
}

type ResizeDirection =
  | 'top-left' | 'top' | 'top-right'
  | 'left' | 'right'
  | 'bottom-left' | 'bottom' | 'bottom-right';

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
      case 'top': return 'n-resize';
      case 'top-right': return 'ne-resize';
      case 'left': return 'w-resize';
      case 'right': return 'e-resize';
      case 'bottom-left': return 'sw-resize';
      case 'bottom': return 's-resize';
      case 'bottom-right': return 'se-resize';
      default: return 'auto';
    }
  }, []);

  // Исправленная функция проверки границ
  const checkBoundaries = useCallback((
    x: number,
    y: number,
    width: number,
    height: number,
    minWidth: number = 20,
    minHeight: number = 20
  ) => {
    let newX = x;
    let newY = y;
    let newWidth = width;
    let newHeight = height;

    // Гарантируем минимальные размеры
    newWidth = Math.max(minWidth, newWidth);
    newHeight = Math.max(minHeight, newHeight);

    // Проверка левой границы
    if (newX < 0) {
      newWidth += newX; // Уменьшаем ширину на величину выхода за границу
      newX = 0;
    }

    // Проверка верхней границы
    if (newY < 0) {
      newHeight += newY;
      newY = 0;
    }

    // Проверка правой границы
    if (newX + newWidth > slideWidth) {
      newWidth = slideWidth - newX;
    }

    // Проверка нижней границы
    if (newY + newHeight > slideHeight) {
      newHeight = slideHeight - newY;
    }

    // Повторно проверяем минимальные размеры после коррекции границ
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
        aspectRatio
      } = resizeStateRef.current;

      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      // Минимальные размеры
      let minHeight = 20;
      let minWidth = 20;

      if (element.type === 'text') {
        minHeight = Math.max(20, element.fontSize + 10);
        minWidth = Math.max(20, element.fontSize);
      }

      let newX = elementStartX;
      let newY = elementStartY;
      let newWidth = elementStartWidth;
      let newHeight = elementStartHeight;

      // УПРОЩЕННАЯ ЛОГИКА: Элемент НЕ двигается, меняется только размер
      // Противоположная сторона остается на месте
      switch (direction) {
        case 'top-left':
          // Правый нижний угол фиксирован
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);
          newX = elementStartX + (elementStartWidth - newWidth);
          newY = elementStartY + (elementStartHeight - newHeight);
          break;
        case 'top':
          // Нижняя грань фиксирована
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);
          newY = elementStartY + (elementStartHeight - newHeight);
          break;
        case 'top-right':
          // Левый нижний угол фиксирован
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);
          newY = elementStartY + (elementStartHeight - newHeight);
          break;
        case 'left':
          // Правая грань фиксирована
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newX = elementStartX + (elementStartWidth - newWidth);
          break;
        case 'right':
          // Левая грань фиксирована
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          break;
        case 'bottom-left':
          // Правый верхний угол фиксирован
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);
          newX = elementStartX + (elementStartWidth - newWidth);
          break;
        case 'bottom':
          // Верхняя грань фиксирована
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);
          break;
        case 'bottom-right':
          // Левый верхний угол фиксирован
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);
          break;
      }

      // Сохранение пропорций для изображений (при зажатом Shift)
      if (element.type === 'image' && moveEvent.shiftKey) {
        const targetAspectRatio = aspectRatio;

        // Определяем, какая ось ведущая
        const widthChange = Math.abs(newWidth - elementStartWidth);
        const heightChange = Math.abs(newHeight - elementStartHeight);

        if (widthChange > heightChange) {
          // Ширина - ведущая ось
          const calculatedHeight = newWidth / targetAspectRatio;

          // Корректируем позицию для направлений, которые двигают элемент
          if (direction.includes('top') || direction.includes('bottom')) {
            newHeight = calculatedHeight;
            if (direction.includes('top')) {
              newY = elementStartY + (elementStartHeight - newHeight);
            }
          }
        } else {
          // Высота - ведущая ось
          const calculatedWidth = newHeight * targetAspectRatio;

          // Корректируем позицию для направлений, которые двигают элемент
          if (direction.includes('left') || direction.includes('right')) {
            newWidth = calculatedWidth;
            if (direction.includes('left')) {
              newX = elementStartX + (elementStartWidth - newWidth);
            }
          }
        }
      }

      // Сохранение пропорций для текста (когда Shift НЕ зажат)
      if (element.type === 'text' && !moveEvent.shiftKey) {
        const textAspectRatio = elementStartWidth / elementStartHeight;
        const widthChange = Math.abs(newWidth - elementStartWidth);
        const heightChange = Math.abs(newHeight - elementStartHeight);

        if (widthChange > heightChange) {
          // Ширина - ведущая ось
          const calculatedHeight = newWidth / textAspectRatio;

          // Корректируем позицию для направлений, которые двигают элемент
          if (direction.includes('top') || direction.includes('bottom')) {
            newHeight = calculatedHeight;
            if (direction.includes('top')) {
              newY = elementStartY + (elementStartHeight - newHeight);
            }
          }
        } else {
          // Высота - ведущая ось
          const calculatedWidth = newHeight * textAspectRatio;

          // Корректируем позицию для направлений, которые двигают элемент
          if (direction.includes('left') || direction.includes('right')) {
            newWidth = calculatedWidth;
            if (direction.includes('left')) {
              newX = elementStartX + (elementStartWidth - newWidth);
            }
          }
        }
      }

      // Применяем проверку границ
      const bounded = checkBoundaries(newX, newY, newWidth, newHeight, minWidth, minHeight);

      onElementResize(elementId, bounded.x, bounded.y, bounded.width, bounded.height);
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
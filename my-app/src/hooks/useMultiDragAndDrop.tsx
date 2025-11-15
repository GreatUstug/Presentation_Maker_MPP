// hooks/useMultiDragAndDrop.ts
import { useState, useRef, useCallback } from 'react';
import type { SlideElement } from "../types/slideContent.ts";

interface UseMultiDragAndDropProps {
  selectedElementIds: string[];
  onElementMove: (elementId: string, newX: number, newY: number) => void;
  slideElements: SlideElement[];
  slideWidth: number;
  slideHeight: number;
}

export function useMultiDragAndDrop({
                                      selectedElementIds,
                                      onElementMove,
                                      slideElements,
                                      slideWidth,
                                      slideHeight
                                    }: UseMultiDragAndDropProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [draggingElements, setDraggingElements] = useState<string[]>([]);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    elementPositions: Map<string, { startX: number; startY: number }>;
  } | null>(null);

  const checkBoundaries = useCallback((element: SlideElement, newX: number, newY: number) => {
    let boundedX = Math.max(0, newX);
    let boundedY = Math.max(0, newY);

    // Проверка правой границы
    if (boundedX + element.width > slideWidth) {
      boundedX = slideWidth - element.width;
    }

    // Проверка нижней границы
    if (boundedY + element.height > slideHeight) {
      boundedY = slideHeight - element.height;
    }

    return { x: boundedX, y: boundedY };
  }, [slideWidth, slideHeight]);

  const handleElementMouseDown = useCallback((
    e: React.MouseEvent,
    element: SlideElement,
    currentSelectedIds: string[]
  ) => {
    e.stopPropagation();

    // Всегда используем переданные текущие выделенные элементы
    const elementsToDrag = currentSelectedIds && currentSelectedIds.length > 0
      ? currentSelectedIds
      : [element.id];

    console.log('Starting drag with elements:', elementsToDrag); // Для отладки

    if (elementsToDrag.length === 0) return;

    setIsDragging(true);
    setDraggingElements(elementsToDrag);

    // Сохраняем начальные позиции всех перемещаемых элементов
    const elementPositions = new Map<string, { startX: number; startY: number }>();

    elementsToDrag.forEach(elementId => {
      const el = slideElements.find(el => el.id === elementId);
      if (el) {
        elementPositions.set(elementId, {
          startX: el.x,
          startY: el.y
        });
      }
    });

    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      elementPositions
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragStateRef.current) return;

      const { startX, startY, elementPositions } = dragStateRef.current;
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      // Перемещаем все выбранные элементы с сохранением относительных позиций
      elementsToDrag.forEach(elementId => {
        const initialPos = elementPositions.get(elementId);
        if (initialPos) {
          const element = slideElements.find(el => el.id === elementId);
          if (element) {
            let newX = initialPos.startX + deltaX;
            let newY = initialPos.startY + deltaY;

            // Проверяем границы для каждого элемента
            const bounded = checkBoundaries(element, newX, newY);
            newX = bounded.x;
            newY = bounded.y;

            onElementMove(elementId, newX, newY);
          }
        }
      });
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      setIsDragging(false);
      setDraggingElements([]);
      dragStateRef.current = null;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp, { once: true });

    // Предотвращаем выделение текста при перетаскивании
    e.preventDefault();

  }, [onElementMove, slideElements, checkBoundaries]);

  return {
    isDragging,
    draggingElements,
    handleElementMouseDown
  };
}
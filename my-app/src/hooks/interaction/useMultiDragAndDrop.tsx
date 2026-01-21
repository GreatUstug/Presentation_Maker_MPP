import { useCallback, useRef, useState } from "react";
import type { SlideElement } from "../../types/slideContent.ts";

interface UseMultiDragAndDropProps {
  selectedElementIds: string[];
  onElementMove: (elementId: string, newX: number, newY: number) => void;
  slideElements: SlideElement[];
  slideWidth: number;
  slideHeight: number;
}

interface DragState {
  startX: number;
  startY: number;
  elementPositions: Map<string, { startX: number; startY: number }>;
  draggedElements: string[];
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
  const dragStateRef = useRef<DragState | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  // Мемоизированная функция проверки границ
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

  // Получение элементов для перетаскивания
  const getElementsToDrag = useCallback((element: SlideElement): string[] => {
    // Если элемент уже выделен - перетаскиваем все выделенные
    if (selectedElementIds.includes(element.id)) {
      return selectedElementIds;
    }
    // Иначе перетаскиваем только этот элемент
    return [element.id];
  }, [selectedElementIds]);

  // Получение начальных позиций элементов
  const getElementPositions = useCallback((elementIds: string[]) => {
    const positions = new Map<string, { startX: number; startY: number }>();

    elementIds.forEach(elementId => {
      const element = slideElements.find(el => el.id === elementId);
      if (element) {
        positions.set(elementId, {
          startX: element.x,
          startY: element.y
        });
      }
    });

    return positions;
  }, [slideElements]);

  const handleElementMouseDown = useCallback((
    e: React.MouseEvent,
    element: SlideElement,
    newSelectedIds?: string[]
  ) => {
    e.stopPropagation();
    e.preventDefault();

    // Очищаем предыдущий cleanup если есть
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    // Определяем какие элементы будем перетаскивать
    const elementsToDrag = newSelectedIds || getElementsToDrag(element);

    if (elementsToDrag.length === 0) return;

    setIsDragging(true);
    setDraggingElements(elementsToDrag);

    // Сохраняем начальные позиции всех перемещаемых элементов
    const elementPositions = getElementPositions(elementsToDrag);

    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      elementPositions,
      draggedElements: elementsToDrag
    };

    // Обработчики для document
    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragStateRef.current) return;

      const { startX, startY, elementPositions, draggedElements } = dragStateRef.current;
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      // Перемещаем все выбранные элементы
      draggedElements.forEach(elementId => {
        const initialPos = elementPositions.get(elementId);
        if (initialPos) {
          const element = slideElements.find(el => el.id === elementId);
          if (element) {
            const newX = initialPos.startX + deltaX;
            const newY = initialPos.startY + deltaY;

            const bounded = checkBoundaries(element, newX, newY);
            onElementMove(elementId, bounded.x, bounded.y);
          }
        }
      });
    };

    const handleMouseUp = () => {
      cleanup();
    };

    const cleanup = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      setIsDragging(false);
      setDraggingElements([]);
      dragStateRef.current = null;
      cleanupRef.current = null;

      // Восстанавливаем нормальный курсор и выделение
      document.body.style.userSelect = "auto";
      document.body.style.cursor = "default";
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp, { once: true });

    // Предотвращаем выделение текста при перетаскивании
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";

    // Сохраняем функцию cleanup
    cleanupRef.current = cleanup;

  }, [getElementsToDrag, getElementPositions, slideElements, checkBoundaries, onElementMove]);

  // Очистка при размонтировании компонента
  const cleanup = useCallback(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
  }, []);

  return {
    isDragging,
    draggingElements,
    handleElementMouseDown,
    cleanup
  };
}
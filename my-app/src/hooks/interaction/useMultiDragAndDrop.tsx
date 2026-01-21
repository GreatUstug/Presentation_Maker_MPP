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

  const checkGroupBoundaries = useCallback((
    elements: SlideElement[],
    deltaX: number,
    deltaY: number
  ) => {
    let adjustedDeltaX = deltaX;
    let adjustedDeltaY = deltaY;

    // Проверяем все элементы в группе
    elements.forEach(element => {
      const newX = element.x + deltaX;
      const newY = element.y + deltaY;

      // Левая граница
      if (newX < 0) {
        adjustedDeltaX = Math.max(adjustedDeltaX, -element.x);
      }

      // Верхняя граница
      if (newY < 0) {
        adjustedDeltaY = Math.max(adjustedDeltaY, -element.y);
      }

      // Правая граница
      if (newX + element.width > slideWidth) {
        adjustedDeltaX = Math.min(adjustedDeltaX, slideWidth - element.width - element.x);
      }

      // Нижняя граница
      if (newY + element.height > slideHeight) {
        adjustedDeltaY = Math.min(adjustedDeltaY, slideHeight - element.height - element.y);
      }
    });

    return { deltaX: adjustedDeltaX, deltaY: adjustedDeltaY };
  }, [slideWidth, slideHeight]);

  const getElementsToDrag = useCallback((element: SlideElement): string[] => {
    if (selectedElementIds.includes(element.id)) {
      return selectedElementIds;
    }
    return [element.id];
  }, [selectedElementIds]);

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

    // Получаем данные о всех перемещаемых элементах
    const draggedElementsData = slideElements.filter(el =>
      elementsToDrag.includes(el.id)
    );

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

      // Вычисляем дельту перемещения
      let deltaX = moveEvent.clientX - startX;
      let deltaY = moveEvent.clientY - startY;

      // Проверяем границы для всей группы
      const boundedDeltas = checkGroupBoundaries(draggedElementsData, deltaX, deltaY);
      deltaX = boundedDeltas.deltaX;
      deltaY = boundedDeltas.deltaY;

      // Перемещаем все выбранные элементы с учетом ограничений
      draggedElements.forEach(elementId => {
        const initialPos = elementPositions.get(elementId);
        if (initialPos) {
          const newX = initialPos.startX + deltaX;
          const newY = initialPos.startY + deltaY;

          onElementMove(elementId, newX, newY);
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

  }, [getElementsToDrag, getElementPositions, slideElements, checkGroupBoundaries, onElementMove]);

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
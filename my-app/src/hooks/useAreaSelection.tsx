import { useState, useRef, useCallback } from 'react';

interface UseAreaSelectionProps {
  containerRef: React.RefObject<HTMLElement>;
  onSelectionChange: (elementIds: string[]) => void;
  getAllElements: () => Array<{ id: string; x: number; y: number; width: number; height: number }>;
}

export function useAreaSelection({
                                   containerRef,
                                   onSelectionChange,
                                   getAllElements,
                                 }: UseAreaSelectionProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionRect, setSelectionRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const startPosRef = useRef({ x: 0, y: 0 });
  const selectionRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Начинаем выделение только при клике левой кнопкой без модификаторов
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;

    startPosRef.current = { x: startX, y: startY };
    setIsSelecting(true);

    const initialRect = {
      x: startX,
      y: startY,
      width: 0,
      height: 0,
    };
    setSelectionRect(initialRect);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isSelecting) return;

      const currentX = moveEvent.clientX - rect.left;
      const currentY = moveEvent.clientY - rect.top;

      const x = Math.min(startPosRef.current.x, currentX);
      const y = Math.min(startPosRef.current.y, currentY);
      const width = Math.abs(currentX - startPosRef.current.x);
      const height = Math.abs(currentY - startPosRef.current.y);

      setSelectionRect({ x, y, width, height });

      // Находим элементы, попадающие в область выделения
      const elements = getAllElements();
      const selectedElements = elements.filter(element => {
        // Проверяем пересечение прямоугольника элемента с областью выделения
        const elementRight = element.x + element.width;
        const elementBottom = element.y + element.height;
        const selectionRight = x + width;
        const selectionBottom = y + height;

        // Если прямоугольники пересекаются
        return !(
          element.x > selectionRight ||
          elementRight < x ||
          element.y > selectionBottom ||
          elementBottom < y
        );
      });

      if (selectedElements.length > 0) {
        onSelectionChange(selectedElements.map(el => el.id));
      }
    };

    const handleMouseUp = () => {
      setIsSelecting(false);
      setSelectionRect(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      // После завершения выделения сбрасываем выбор, если не было выбрано элементов
      const elements = getAllElements();
      const selectedElements = elements.filter(element => {
        if (!selectionRect) return false;

        const elementRight = element.x + element.width;
        const elementBottom = element.y + element.height;
        const selectionRight = selectionRect.x + selectionRect.width;
        const selectionBottom = selectionRect.y + selectionRect.height;

        return !(
          element.x > selectionRight ||
          elementRight < selectionRect.x ||
          element.y > selectionBottom ||
          elementBottom < selectionRect.y
        );
      });

      if (selectedElements.length === 0) {
        onSelectionChange([]);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp, { once: true });
  }, [containerRef, isSelecting, getAllElements, onSelectionChange]);

  return {
    isSelecting,
    selectionRect,
    selectionRef,
    handleMouseDown,
  };
}
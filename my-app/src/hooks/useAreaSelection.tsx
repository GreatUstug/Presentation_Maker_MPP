// hooks/useAreaSelection.ts
import { useState, useCallback, useRef } from 'react';

interface UseAreaSelectionProps {
  onElementsSelect: (elementIds: string[]) => void;
}

export function useAreaSelection({ onElementsSelect }: UseAreaSelectionProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
  const selectionRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey) return;

    setIsSelecting(true);
    const startX = e.clientX;
    const startY = e.clientY;

    setSelectionRect(new DOMRect(startX, startY, 0, 0));

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const currentX = moveEvent.clientX;
      const currentY = moveEvent.clientY;

      setSelectionRect(new DOMRect(
        Math.min(startX, currentX),
        Math.min(startY, currentY),
        Math.abs(currentX - startX),
        Math.abs(currentY - startY)
      ));
    };

    const handleMouseUp = () => {
      setIsSelecting(false);
      setSelectionRect(null);

      // Здесь можно добавить логику определения элементов в области выделения
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp, { once: true });
  }, [onElementsSelect]);

  return {
    isSelecting,
    selectionRect,
    selectionRef,
    handleMouseDown
  };
}
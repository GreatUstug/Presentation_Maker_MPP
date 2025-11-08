// hooks/useDragAndDrop.ts (исправленная версия)
import { useState, useRef, useCallback } from 'react';

interface UseDragAndDropProps {
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onDrop?: (targetId: string) => void;
}

export function useDragAndDrop({ onDragStart, onDragEnd, onDrop }: UseDragAndDropProps = {}) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [currentDroppable, setCurrentDroppable] = useState<string | null>(null);

  const dragElementRef = useRef<HTMLElement | null>(null);
  const startCoordsRef = useRef({ x: 0, y: 0 });

  const handleMouseDown = useCallback((event: React.MouseEvent, elementId: string) => {
    const element = event.currentTarget as HTMLElement;
    dragElementRef.current = element;

    const rect = element.getBoundingClientRect();

    const shiftX = event.clientX - rect.left;
    const shiftY = event.clientY - rect.top;

    setDragOffset({ x: shiftX, y: shiftY });
    startCoordsRef.current = { x: event.pageX, y: event.pageY };

    element.style.position = 'absolute';
    element.style.zIndex = '1000';

    if (element.parentElement !== document.body) {
      document.body.appendChild(element);
    }

    moveAt(event.pageX, event.pageY);

    function moveAt(pageX: number, pageY: number) {
      if (!dragElementRef.current) return;

      dragElementRef.current.style.left = pageX - shiftX + 'px';
      dragElementRef.current.style.top = pageY - shiftY + 'px';
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging) {
        setIsDragging(true);
        onDragStart?.();
      }

      moveAt(event.pageX, event.pageY);

      if (dragElementRef.current) {
        dragElementRef.current.hidden = true;
      }

      const elemBelow = document.elementFromPoint(event.clientX, event.clientY);

      if (dragElementRef.current) {
        dragElementRef.current.hidden = false;
      }

      if (!elemBelow) {
        setCurrentDroppable(null);
        return;
      }

      const droppableElem = elemBelow.closest('[data-droppable]') as HTMLElement;
      const droppableId = droppableElem?.dataset.droppableId || null;

      if (currentDroppable !== droppableId) {
        setCurrentDroppable(droppableId);
      }
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      setIsDragging(false);
      onDragEnd?.();

      if (currentDroppable && onDrop) {
        onDrop(currentDroppable);
      }

      if (dragElementRef.current) {
        dragElementRef.current.style.position = '';
        dragElementRef.current.style.zIndex = '';
        dragElementRef.current.style.left = '';
        dragElementRef.current.style.top = '';
        dragElementRef.current.hidden = false;
      }

      setCurrentDroppable(null);
      dragElementRef.current = null;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp, { once: true });

    event.preventDefault();

    const img = event.target as HTMLImageElement;
    if (img && img.tagName === 'IMG') {
      img.ondragstart = () => false;
    }

  }, [isDragging, currentDroppable, onDragStart, onDragEnd, onDrop]);

  return {
    isDragging,
    currentDroppable,
    handleMouseDown
  };
}
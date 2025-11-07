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

    // Получаем координаты элемента относительно документа
    const rect = element.getBoundingClientRect();

    // Вычисляем сдвиг курсора относительно элемента
    const shiftX = event.clientX - rect.left;
    const shiftY = event.clientY - rect.top;

    setDragOffset({ x: shiftX, y: shiftY });
    startCoordsRef.current = { x: event.pageX, y: event.pageY };

    // Подготавливаем элемент к перемещению
    element.style.position = 'absolute';
    element.style.zIndex = '1000';

    // Если элемент уже в body, не добавляем его снова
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

      // Скрываем перемещаемый элемент для определения элемента под ним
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

      // Ищем ближайший droppable элемент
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

      // Возвращаем элемент на место или обрабатываем окончание переноса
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

    // Предотвращаем браузерный Drag and Drop
    event.preventDefault();

    // Отключаем браузерный Drag and Drop для изображений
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
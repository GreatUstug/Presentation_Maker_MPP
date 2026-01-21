import { useCallback, useRef, useState } from "react";
import type { SlideElement } from "../../types/slideContent.ts";

interface UseResizeProps {
  onElementResize: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
  slideWidth: number;
  slideHeight: number;
}

export type ResizeDirection =
  | "top-left" | "top" | "top-right"
  | "left" | "right"
  | "bottom-left" | "bottom" | "bottom-right";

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

  const checkBoundaries = useCallback((
    x: number,
    y: number,
    width: number,
    height: number,
    element?: SlideElement
  ) => {
    let newX = Math.max(0, x);
    let newY = Math.max(0, y);

    // Минимальные размеры в зависимости от типа элемента
    let minWidth = 20;
    let minHeight = 20;

    if (element?.type === "text") {
      const textElement = element as any;
      const text = textElement.content || "";
      // Минимальная ширина зависит от длины текста
      minWidth = Math.max(40, Math.min(text.length * 3, 200));
      // Минимальная высота зависит от размера шрифта
      minHeight = Math.max(30, Math.min((textElement.fontSize || 24) * 1.2, 100));
    }

    let newWidth = Math.max(minWidth, width);
    let newHeight = Math.max(minHeight, height);

    if (newX + newWidth > slideWidth) {
      newWidth = slideWidth - newX;
    }

    if (newY + newHeight > slideHeight) {
      newHeight = slideHeight - newY;
    }

    // Повторная проверка минимальных размеров после корректировки границ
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
      aspectRatio
    };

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
      let minWidth = 20;
      let minHeight = 20;

      if (element.type === "text") {
        const textElement = element as any;
        const text = textElement.content || "";
        minWidth = Math.max(40, Math.min(text.length * 3, 200));
        minHeight = Math.max(30, Math.min((textElement.fontSize || 24) * 1.2, 100));
      }

      let newX = elementStartX;
      let newY = elementStartY;
      let newWidth = elementStartWidth;
      let newHeight = elementStartHeight;

      switch (direction) {
        case "top-left":
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);
          newX = elementStartX + (elementStartWidth - newWidth);
          newY = elementStartY + (elementStartHeight - newHeight);
          break;
        case "top":
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);
          newY = elementStartY + (elementStartHeight - newHeight);
          break;
        case "top-right":
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          newHeight = Math.max(minHeight, elementStartHeight - deltaY);
          newY = elementStartY + (elementStartHeight - newHeight);
          break;
        case "left":
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newX = elementStartX + (elementStartWidth - newWidth);
          break;
        case "right":
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          break;
        case "bottom-left":
          newWidth = Math.max(minWidth, elementStartWidth - deltaX);
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);
          newX = elementStartX + (elementStartWidth - newWidth);
          break;
        case "bottom":
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);
          break;
        case "bottom-right":
          newWidth = Math.max(minWidth, elementStartWidth + deltaX);
          newHeight = Math.max(minHeight, elementStartHeight + deltaY);
          break;
      }

      // Сохранение пропорций при зажатом Shift
      if (moveEvent.shiftKey) {
        const widthChange = Math.abs(newWidth - elementStartWidth);
        const heightChange = Math.abs(newHeight - elementStartHeight);

        // Используем большее изменение как основное
        if (widthChange > heightChange) {
          const calculatedHeight = newWidth / aspectRatio;
          newHeight = Math.max(minHeight, calculatedHeight);

          // Корректируем позицию если изменяем сверху
          if (direction.includes("top")) {
            newY = elementStartY + (elementStartHeight - newHeight);
          }
          if (direction.includes("left") && !direction.includes("right")) {
            newX = elementStartX + (elementStartWidth - newWidth);
          }
        } else {
          const calculatedWidth = newHeight * aspectRatio;
          newWidth = Math.max(minWidth, calculatedWidth);

          // Корректируем позицию если изменяем слева
          if (direction.includes("left")) {
            newX = elementStartX + (elementStartWidth - newWidth);
          }
        }
      }

      const bounded = checkBoundaries(newX, newY, newWidth, newHeight, element);
      onElementResize(elementId, bounded.x, bounded.y, bounded.width, bounded.height);
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      setIsResizing(false);
      setResizingElementId(null);
      setCurrentResizeDirection(null);
      resizeStateRef.current = null;
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp, { once: true });
  }, [onElementResize, checkBoundaries]);

  return {
    isResizing,
    resizingElementId,
    currentResizeDirection,
    handleResizeStart
  };
}
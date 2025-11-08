// SlideRenderer.tsx
import { useRef, useEffect, useState } from 'react';
import styles from "./styles/SlideRenderer.module.css";
import type { Slide } from "../types/slides";
import type { SlideElement } from "../types/slideContent.ts";

interface SlideRendererProps {
  slide: Slide;
  scale?: number;
  interactive?: boolean;
  selectedElementIds?: string[];
  onElementClick?: (elementId: string) => void;
  onElementMove?: (elementId: string, newX: number, newY: number) => void;
  className?: string;
  showSlideNumber?: boolean;
  slideIndex?: number;
}

function SlideRenderer({
                         slide,
                         scale = 1,
                         interactive = false,
                         selectedElementIds = [],
                         onElementClick,
                         onElementMove,
                         className = "",
                         showSlideNumber = false,
                         slideIndex = 0
                       }: SlideRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingElementId, setDraggingElementId] = useState<string | null>(null);
  const dragStateRef = useRef<{
    elementId: string;
    startX: number;
    startY: number;
    elementStartX: number;
    elementStartY: number;
  } | null>(null);

  // Функция для получения стилей фона
  const getSlideStyle = (bg: Slide["background"]) => {
    if (!bg) return { backgroundColor: "#f3e4f5" };

    switch (bg.type) {
      case "color":
        return { backgroundColor: bg.value };
      case "image":
        return {
          backgroundImage: `url(${bg.url})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        };
      case "gradient":
        const direction =
          bg.direction === "horizontal"
            ? "to right"
            : bg.direction === "vertical"
              ? "to bottom"
              : "circle at center";
        return {
          background: `linear-gradient(${direction}, ${bg.colors.join(", ")})`,
        };
      default:
        return { backgroundColor: "#f3e4f5" };
    }
  };

  // Функция для проверки границ
  const checkBoundaries = (element: SlideElement, newX: number, newY: number) => {
    if (!containerRef.current) return { x: newX, y: newY };

    const containerRect = containerRef.current.getBoundingClientRect();

    // Получаем реальные размеры контейнера с учетом масштаба
    const containerWidth = containerRect.width / scale;
    const containerHeight = containerRect.height / scale;

    // Ограничиваем координаты, чтобы элемент не выходил за границы
    const boundedX = Math.max(0, Math.min(newX, containerWidth - element.width));
    const boundedY = Math.max(0, Math.min(newY, containerHeight - element.height));

    return { x: boundedX, y: boundedY };
  };

  // Обработчик нажатия мыши на элемент
  const handleElementMouseDown = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();

    if (!interactive || !onElementMove) return;

    // Выделяем элемент при клике
    onElementClick?.(element.id);

    // Начинаем перетаскивание
    setDraggingElementId(element.id);

    dragStateRef.current = {
      elementId: element.id,
      startX: e.clientX,
      startY: e.clientY,
      elementStartX: element.x,
      elementStartY: element.y,
    };

    // Добавляем обработчики на document
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Обработчик движения мыши
  const handleMouseMove = (e: MouseEvent) => {
    if (!dragStateRef.current || !onElementMove) return;

    const { elementId, startX, startY, elementStartX, elementStartY } = dragStateRef.current;

    // Находим текущий элемент
    const currentElement = slide.elements.find(el => el.id === elementId);
    if (!currentElement) return;

    // Вычисляем смещение с учетом масштаба
    const deltaX = (e.clientX - startX) / scale;
    const deltaY = (e.clientY - startY) / scale;

    // Новые координаты элемента
    let newX = elementStartX + deltaX;
    let newY = elementStartY + deltaY;

    // Проверяем границы и корректируем координаты
    const boundedCoords = checkBoundaries(currentElement, newX, newY);
    newX = boundedCoords.x;
    newY = boundedCoords.y;

    // Обновляем позицию элемента
    onElementMove(elementId, newX, newY);
  };

  // Обработчик отпускания мыши
  const handleMouseUp = () => {
    setDraggingElementId(null);
    dragStateRef.current = null;

    // Убираем обработчики
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  // Очищаем обработчики при размонтировании
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleElementClick = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    onElementClick?.(element.id);
  };

  return (
    <div
      ref={containerRef}
      className={`${styles.slideContainer} ${className}`}
      style={{
        ...getSlideStyle(slide.background),
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        overflow: 'hidden', // Добавляем скрытие выходящих за пределы элементов
      }}
    >
      {showSlideNumber && (
        <div className={styles.slideNumber}>
          {slideIndex + 1}
        </div>
      )}

      {slide.elements.map((el) => (
        <div
          key={el.id}
          className={`${styles.slideElement} ${
            selectedElementIds.includes(el.id) ? styles.selectedElement : ""
          } ${interactive ? styles.interactive : ""} ${
            draggingElementId === el.id ? styles.dragging : ""
          }`}
          style={{
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            cursor: interactive ? (draggingElementId === el.id ? "grabbing" : "grab") : "default",
          }}
          onClick={(e) => handleElementClick(e, el)}
          onMouseDown={(e) => handleElementMouseDown(e, el)}
          draggable={false}
        >
          {el.type === "text" ? (
            <div
              style={{
                width: "100%",
                height: "100%",
                color: el.color,
                fontFamily: el.fontFamily,
                fontSize: `${el.fontSize}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                userSelect: "none",
                overflow: "hidden",
              }}
            >
              {el.content}
            </div>
          ) : el.type === "image" ? (
            <img
              src={el.url}
              alt="element"
              draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default SlideRenderer;
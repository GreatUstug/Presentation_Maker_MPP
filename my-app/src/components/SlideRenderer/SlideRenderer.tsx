import { useRef } from 'react';
import styles from "./SlideRenderer.module.css";
import type { Slide } from "../../types/slides.ts";
import type { SlideElement } from "../../types/slideContent.ts";
import { useMultiDragAndDrop } from '../../hooks/useMultiDragAndDrop';
import { useResize } from '../../hooks/useResize';

interface SlideRendererProps {
  slide: Slide;
  scale?: number;
  interactive?: boolean;
  selectedElementIds?: string[];
  onElementClick?: (elementId: string, isMultiSelect?: boolean) => void;
  onElementMove?: (elementId: string, newX: number, newY: number) => void;
  onElementResize?: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
  className?: string;
  showSlideNumber?: boolean;
  slideIndex?: number;
}

const SLIDE_WIDTH = 800;
const SLIDE_HEIGHT = 600;

function SlideRenderer({
                         slide,
                         scale = 1,
                         interactive = false,
                         selectedElementIds = [],
                         onElementClick,
                         onElementMove,
                         onElementResize,
                         className = "",
                         showSlideNumber = false,
                         slideIndex = 0,
                       }: SlideRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    isDragging,
    draggingElements,
    handleElementMouseDown
  } = useMultiDragAndDrop({
    selectedElementIds,
    onElementMove: onElementMove || (() => {}),
    slideElements: slide.elements,
    slideWidth: SLIDE_WIDTH,
    slideHeight: SLIDE_HEIGHT
  });

  const {
    isResizing,
    resizingElementId,
    currentResizeDirection,
    handleResizeStart
  } = useResize({
    onElementResize: onElementResize || (() => {}),
    slideWidth: SLIDE_WIDTH,
    slideHeight: SLIDE_HEIGHT
  });

  const getSlideStyle = (bg: Slide["background"]) => {
    if (!bg) return {
      backgroundColor: "#f3e4f5",
      width: `${SLIDE_WIDTH}px`,
      height: `${SLIDE_HEIGHT}px`
    };

    const baseStyle = {
      width: `${SLIDE_WIDTH}px`,
      height: `${SLIDE_HEIGHT}px`
    };

    switch (bg.type) {
      case "color":
        return { ...baseStyle, backgroundColor: bg.value };
      case "image":
        return {
          ...baseStyle,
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
          ...baseStyle,
          background: `linear-gradient(${direction}, ${bg.colors.join(", ")})`,
        };
      default:
        return { ...baseStyle, backgroundColor: "#f3e4f5" };
    }
  };

  const handleElementClick = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    const isMultiSelect = e.ctrlKey || e.metaKey;
    onElementClick?.(element.id, isMultiSelect);
  };

  // В SlideRenderer.tsx обновите handleElementMouseDownEvent:
  // В SlideRenderer.tsx обновите handleElementMouseDownEvent:
  // В SlideRenderer.tsx полностью перепишите handleElementMouseDownEvent:
  const handleElementMouseDownEvent = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();

    if (!interactive || !onElementMove || isResizing) return;

    const isMultiSelect = e.ctrlKey || e.metaKey;
    const isCurrentlySelected = selectedElementIds.includes(element.id);

    let newSelectedIds: string[] = [];

    if (isMultiSelect) {
      // Мультивыделение - добавляем или убираем элемент
      if (isCurrentlySelected) {
        newSelectedIds = selectedElementIds.filter(id => id !== element.id);
      } else {
        newSelectedIds = [...selectedElementIds, element.id];
      }
      // Сообщаем о изменении выделения
      onElementClick?.(element.id, true);
    } else {
      // Одиночное выделение
      if (!isCurrentlySelected) {
        newSelectedIds = [element.id];
        // Сообщаем о изменении выделения (сброс предыдущего)
        onElementClick?.(element.id, false);
      } else {
        // Элемент уже выделен - оставляем текущее выделение
        newSelectedIds = [...selectedElementIds];
      }
    }

    // Если новое выделение пустое (последний элемент убран при мультивыделении)
    if (newSelectedIds.length === 0) {
      newSelectedIds = [element.id];
      onElementClick?.(element.id, false);
    }

    console.log('New selection:', newSelectedIds); // Для отладки

    // Всегда передаем актуальные выделенные элементы в хук перетаскивания
    handleElementMouseDown(e, element, newSelectedIds);
  };
const calculateFontSize = (element: SlideElement, width: number, height: number) => {
  if (element.type !== 'text') return element.fontSize;

  const contentLength = element.content?.length || 1;
  const area = width * height;

  let calculatedSize = Math.sqrt(area / contentLength) * 0.5;
  calculatedSize = Math.max(12, Math.min(calculatedSize, element.fontSize || 24));

  return Math.floor(calculatedSize);
};

  const getElementStyle = (el: SlideElement) => {
    const baseStyle = {
      left: el.x,
      top: el.y,
      width: el.width,
      height: el.height,
      cursor: interactive ?
        (draggingElements.includes(el.id) ? "grabbing" : "grab") : "default",
    };

    if (el.type === 'text') {
      const fontSize = calculateFontSize(el, el.width, el.height);

      return {
        ...baseStyle,
        backgroundColor: el.backgroundColor || 'transparent',
        color: el.color || '#000000',
        fontFamily: el.fontFamily || 'Arial, sans-serif',
        fontSize: `${fontSize}px`,
        fontWeight: el.fontWeight || 'normal',
        // УБРАТЬ трансформацию
      };
    }

    return baseStyle;
  };

  // Функция для получения курсора по направлению
  const getCursorForDirection = (direction: string): string => {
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
  };

  // Функция для рендеринга маркеров ресайза (8 точек)
  // В SlideRenderer.tsx обновите функцию renderResizeHandles для отображения активных осей:

// Функция для рендеринга маркеров ресайза (8 точек)
  const renderResizeHandles = (element: SlideElement) => {
    if (!interactive || !onElementResize || selectedElementIds.length !== 1 || !selectedElementIds.includes(element.id)) {
      return null;
    }

    const handles = [
      // Угловые маркеры (обе оси активны)
      { position: 'top-left', cursor: 'nw-resize', axes: ['x', 'y'] },
      { position: 'top-right', cursor: 'ne-resize', axes: ['x', 'y'] },
      { position: 'bottom-left', cursor: 'sw-resize', axes: ['x', 'y'] },
      { position: 'bottom-right', cursor: 'se-resize', axes: ['x', 'y'] },
      // Боковые маркеры (только одна ось активна)
      { position: 'top', cursor: 'n-resize', axes: ['y'] },
      { position: 'right', cursor: 'e-resize', axes: ['x'] },
      { position: 'bottom', cursor: 's-resize', axes: ['y'] },
      { position: 'left', cursor: 'w-resize', axes: ['x'] }
    ];

    return handles.map(handle => {
      const isActive = isResizing && currentResizeDirection === handle.position;

      return (
        <div
          key={handle.position}
          className={`${styles.resizeHandle} ${styles[handle.position]} ${
            isActive ? styles.active : ''
          }`}
          style={{
            cursor: isActive ? getCursorForDirection(handle.position as ResizeDirection) : handle.cursor
          }}
          onMouseDown={(e) => handleResizeHandleMouseDown(e, element, handle.position as any)}
          title={`Изменение: ${handle.axes.join(' и ')}`}
        />
      );
    });
  };
  // Функция для рендеринга содержимого элемента
  // Функция для рендеринга содержимого элемента
  const renderElementContent = (el: SlideElement) => {
    if (el.type === "text") {
      // ... существующий код ...
      return (
        <div
          style={{
            // ... другие стили ...
            // УБРАТЬ трансформацию
          }}
        >
          {el.content}
        </div>
      );
    } else if (el.type === "image") {
      return (
        <img
          src={el.url}
          alt="element"
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: el.objectFit || "cover",
            // УБРАТЬ трансформацию
          }}
        />
      );
    }
    return null;
  };

  return (
    <div
      ref={containerRef}
      className={`${styles.slideContainer} ${className}`}
      style={{
        ...getSlideStyle(slide.background),
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        position: 'relative'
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
            draggingElements.includes(el.id) ? styles.dragging : ""
          } ${resizingElementId === el.id ? styles.resizing : ""}`}
          style={getElementStyle(el)}
          onClick={(e) => handleElementClick(e, el)}
          onMouseDown={(e) => handleElementMouseDownEvent(e, el)}
          draggable={false}
        >
          {renderElementContent(el)}

          {/* Маркеры ресайза (8 точек) */}
          {renderResizeHandles(el)}
        </div>
      ))}
    </div>
  );
}

export default SlideRenderer;
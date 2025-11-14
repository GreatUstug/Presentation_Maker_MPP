import { useRef, useEffect } from 'react';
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

  const handleElementMouseDownEvent = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();

    if (!interactive || !onElementMove || isResizing) return;

    if (!selectedElementIds.includes(element.id) && !(e.ctrlKey || e.metaKey)) {
      onElementClick?.(element.id, false);
    }

    handleElementMouseDown(e, element);
  };

  const handleResizeHandleMouseDown = (e: React.MouseEvent, element: SlideElement, direction: any) => {
    e.stopPropagation();
    handleResizeStart(e, element, direction);
  };

  // Функция для расчета автоматического размера шрифта
  const calculateFontSize = (element: SlideElement, width: number, height: number) => {
    if (element.type !== 'text') return element.fontSize;

    const contentLength = element.content.length;
    const area = width * height;

    let calculatedSize = Math.sqrt(area / Math.max(contentLength, 1)) * 0.8;
    calculatedSize = Math.max(8, Math.min(calculatedSize, element.fontSize));

    return Math.floor(calculatedSize);
  };

  // Функция для получения стилей элемента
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
      return {
        ...baseStyle,
        backgroundColor: el.backgroundColor || 'transparent',
        color: el.color || '#000000',
        fontFamily: el.fontFamily || 'Arial, sans-serif',
        fontSize: `${calculateFontSize(el, el.width, el.height)}px`,
        fontWeight: el.fontWeight || 'normal',
      };
    }

    return baseStyle;
  };

  // Функция для получения курсора по направлению
  const getCursorForDirection = (direction: ResizeDirection): string => {
    switch (direction) {
      case 'top-left': return 'nw-resize';
      case 'top-right': return 'ne-resize';
      case 'bottom-left': return 'sw-resize';
      case 'bottom-right': return 'se-resize';
      default: return 'auto';
    }
  };

  // Функция для рендеринга маркеров ресайза
  const renderResizeHandles = (element: SlideElement) => {
    if (!interactive || !onElementResize || selectedElementIds.length !== 1 || !selectedElementIds.includes(element.id)) {
      return null;
    }

    const handles = [
      { position: 'top-left', cursor: 'nw-resize' },
      { position: 'top-right', cursor: 'ne-resize' },
      { position: 'bottom-left', cursor: 'sw-resize' },
      { position: 'bottom-right', cursor: 'se-resize' }
    ];

    return handles.map(handle => (
      <div
        key={handle.position}
        className={`${styles.resizeHandle} ${styles[handle.position]}`}
        style={{
          cursor: isResizing && currentResizeDirection === handle.position
            ? getCursorForDirection(handle.position as ResizeDirection)
            : handle.cursor
        }}
        onMouseDown={(e) => handleResizeHandleMouseDown(e, element, handle.position as any)}
      />
    ));
  };

  // Функция для рендеринга содержимого элемента
  // SlideRenderer.tsx (добавить в существующий код)
// В функции renderElementContent обновить рендеринг текста для миниатюр:

  const renderElementContent = (el: SlideElement) => {
    if (el.type === "text") {
      // Для миниатюр используем уменьшенный шрифт
      const fontSize = scale < 0.3 ?
        Math.max(8, calculateFontSize(el, el.width, el.height) * scale * 0.7) :
        calculateFontSize(el, el.width, el.height);

      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            userSelect: "none",
            overflow: "hidden",
            wordWrap: "break-word",
            padding: '2px',
            boxSizing: 'border-box',
            textAlign: 'center',
            lineHeight: '1.1',
            whiteSpace: 'pre-wrap',
            backgroundColor: 'transparent',
            fontSize: `${fontSize}px`,
            fontFamily: el.fontFamily || 'Arial, sans-serif',
            fontWeight: el.fontWeight || 'normal',
            color: el.color || '#000000',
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
            objectFit: el.objectFit || "cover"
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

          {/* Маркеры ресайза */}
          {renderResizeHandles(el)}
        </div>
      ))}
    </div>
  );
}

export default SlideRenderer;
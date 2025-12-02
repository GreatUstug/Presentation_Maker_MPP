import { useRef, useEffect, useCallback } from 'react';
import styles from "./SlideRenderer.module.css";
import type { Slide } from "../../types/slides.ts";
import type { SlideElement } from "../../types/slideContent.ts";
import { useMultiDragAndDrop } from '../../hooks/useMultiDragAndDrop';
import { useResize } from '../../hooks/useResize';
import type { ResizeDirection } from '../../hooks/useResize';
import { useAreaSelection } from '../../hooks/useAreaSelection';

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
  const lastClickRef = useRef<{ elementId: string; time: number } | null>(null);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isAreaSelectingRef = useRef(false);

  // Получение всех элементов для area selection
  const getAllElements = useCallback(() => {
    return slide.elements.map(el => ({
      id: el.id,
      x: el.x,
      y: el.y,
      width: el.width,
      height: el.height,
    }));
  }, [slide.elements]);

  // Area selection для выделения нескольких элементов прямоугольником
  const {
    isSelecting: isAreaSelecting,
    selectionRect,
    selectionRef,
    handleMouseDown: handleAreaMouseDown,
  } = useAreaSelection({
    containerRef,
    onSelectionChange: (elementIds) => {
      // При изменении области выделения обновляем состояние
      if (elementIds.length > 0 && interactive && onElementClick) {
        onElementClick('', false); // Сначала сбрасываем выделение
        // Добавляем все элементы из области выделения
        elementIds.forEach((id, index) => {
          onElementClick(id, index > 0); // Первый элемент без multiSelect, остальные с multiSelect
        });
      }
    },
    getAllElements,
  });

  const {
    isDragging,
    draggingElements,
    handleElementMouseDown,
    cleanup: cleanupDrag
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

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      cleanupDrag();
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
      }
    };
  }, [cleanupDrag]);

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

    // Если идет выделение области - игнорируем клики по элементам
    if (isAreaSelectingRef.current) {
      return;
    }

    const now = Date.now();
    const lastClick = lastClickRef.current;

    // Проверяем, был ли двойной клик
    if (lastClick &&
      lastClick.elementId === element.id &&
      now - lastClick.time < 300) {
      // Двойной клик - сбрасываем таймер
      if (clickTimeoutRef.current) {
        clearTimeout(clickTimeoutRef.current);
        clickTimeoutRef.current = null;
      }
      lastClickRef.current = null;
      // Вызываем обработчик с флагом multiSelect = false для выделения только этого элемента
      onElementClick?.(element.id, false);
      return;
    }

    // Одиночный клик или клик на другой элемент
    lastClickRef.current = { elementId: element.id, time: now };

    // Устанавливаем таймер для сброса двойного клика
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }
    clickTimeoutRef.current = setTimeout(() => {
      lastClickRef.current = null;
    }, 300);

    // Обрабатываем обычный клик
    const isMultiSelect = e.ctrlKey || e.metaKey || e.shiftKey;
    onElementClick?.(element.id, isMultiSelect);
  };

  const handleElementMouseDownEvent = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    e.preventDefault();

    // Если идет выделение области - игнорируем
    if (isAreaSelecting) {
      return;
    }

    if (!interactive || !onElementMove || isResizing) return;

    // Если элемент уже выделен и Ctrl/Shift не нажаты, но мы начинаем перетаскивать,
    // то все равно перетаскиваем все выделенные элементы
    const isElementSelected = selectedElementIds.includes(element.id);

    if (isElementSelected) {
      // Если элемент уже в выделении, перетаскиваем все выделенные
      handleElementMouseDown(e, element, selectedElementIds);
    } else {
      // Если элемент не выделен, выделяем его и перетаскиваем
      const newSelection = [element.id];
      // Сначала сообщаем о новом выделении
      onElementClick?.(element.id, false);
      // Затем начинаем перетаскивание
      setTimeout(() => {
        handleElementMouseDown(e, element, newSelection);
      }, 0);
    }
  };

  const handleContainerMouseDown = (e: React.MouseEvent) => {
    // Начинаем выделение области только при клике левой кнопкой без модификаторов
    // и только на пустом месте (не на элементе)
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;

    const target = e.target as HTMLElement;
    if (target.closest(`.${styles.slideElement}`)) {
      // Клик был по элементу, а не по контейнеру
      return;
    }

    // Проверяем, что клик был именно на контейнере слайда
    if (containerRef.current && containerRef.current.contains(target)) {
      isAreaSelectingRef.current = true;
      handleAreaMouseDown(e);

      // Добавляем обработчик для отслеживания конца выделения области
      const handleMouseUp = () => {
        isAreaSelectingRef.current = false;
        document.removeEventListener('mouseup', handleMouseUp);
      };
      document.addEventListener('mouseup', handleMouseUp, { once: true });
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    // Клик на пустое пространство слайда - сбрасываем выделение элементов
    const target = e.target as HTMLElement;
    if (target === containerRef.current ||
      target.closest(`.${styles.slideContainer}`) === containerRef.current) {
      // Проверяем, что клик не был по элементу
      if (!target.closest(`.${styles.slideElement}`)) {
        onElementClick?.('', false);
      }
    }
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
        overflow: 'hidden',
        wordWrap: 'break-word',
        padding: '4px',
        boxSizing: 'border-box' as const,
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

  const handleResizeHandleMouseDown = (e: React.MouseEvent, element: SlideElement, direction: ResizeDirection) => {
    e.stopPropagation();
    e.preventDefault();
    handleResizeStart(e, element, direction);
  };

  const renderResizeHandles = (element: SlideElement) => {
    if (!interactive || !onElementResize || selectedElementIds.length !== 1 || !selectedElementIds.includes(element.id)) {
      return null;
    }

    const handles = [
      { position: 'top-left', cursor: 'nw-resize', axes: ['x', 'y'] },
      { position: 'top-right', cursor: 'ne-resize', axes: ['x', 'y'] },
      { position: 'bottom-left', cursor: 'sw-resize', axes: ['x', 'y'] },
      { position: 'bottom-right', cursor: 'se-resize', axes: ['x', 'y'] },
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
          onMouseDown={(e) => handleResizeHandleMouseDown(e, element, handle.position as ResizeDirection)}
          title={`Изменение: ${handle.axes.join(' и ')}`}
        />
      );
    });
  };

  const renderElementContent = (el: SlideElement) => {
    if (el.type === "text") {
      return (
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "4px",
            boxSizing: "border-box",
            overflow: "hidden",
            wordWrap: "break-word",
            whiteSpace: "pre-wrap"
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
          }}
          onDragStart={(e) => e.preventDefault()}
        />
      );
    }
    return null;
  };

  // Определяем, нужно ли показывать рамку выделения для элемента
  const shouldShowSelectionBorder = (elementId: string) => {
    return selectedElementIds.includes(elementId) && !draggingElements.includes(elementId);
  };

  return (
    <div
      ref={containerRef}
      className={`${styles.slideContainer} ${className}`}
      style={{
        ...getSlideStyle(slide.background),
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        position: 'relative',
        cursor: isAreaSelecting ? 'crosshair' : 'default',
      }}
      onMouseDown={handleContainerMouseDown}
      onClick={handleContainerClick}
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
          data-element-id={el.id}
        >
          {renderElementContent(el)}
          {renderResizeHandles(el)}

          {/* Рамка выделения (показывается только если элемент выделен и не перетаскивается) */}
          {shouldShowSelectionBorder(el.id) && (
            <div
              className={styles.selectionBorder}
              style={{
                position: 'absolute',
                top: -2,
                left: -2,
                width: 'calc(100% + 4px)',
                height: 'calc(100% + 4px)',
                border: '2px solid #4285f4',
                pointerEvents: 'none',
                boxSizing: 'border-box',
              }}
            />
          )}
        </div>
      ))}

      {/* Область выделения (прямоугольник при перетаскивании мыши) */}
      {isAreaSelecting && selectionRect && (
        <div
          ref={selectionRef}
          className={styles.selectionArea}
          style={{
            position: 'absolute',
            left: selectionRect.x,
            top: selectionRect.y,
            width: selectionRect.width,
            height: selectionRect.height,
            backgroundColor: 'rgba(66, 133, 244, 0.2)',
            border: '2px solid rgba(66, 133, 244, 0.8)',
            pointerEvents: 'none',
            zIndex: 1000,
          }}
        />
      )}
    </div>
  );
}

export default SlideRenderer;
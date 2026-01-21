// components/SlideRenderer/SlideRenderer.tsx
import { useRef, useCallback, useState } from 'react';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx'; // Добавить
import styles from "./SlideRenderer.module.css";
import type { Slide } from "../../types/slides.ts";
import type { SlideElement, TextElement } from "../../types/slideContent.ts";
import { useMultiDragAndDrop } from '../../hooks/interaction/useMultiDragAndDrop.tsx';
import { useResize } from '../../hooks/interaction/useResize.tsx';
import type { ResizeDirection } from '../../hooks/interaction/useResize.tsx';
import { useAreaSelection } from '../../hooks/interaction/useAreaSelection.tsx';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { usePresentation } from '../../hooks/presentation/usePresentation.tsx';
import RichTextEditor from '../RichTextEditor/RichTextEditor';
import { updateTextElement } from '../../store/slices/elementsSlice';
import {
  deserializeRichText,
  safeRenderHtml
} from '../../utils/htmlContentUtils';

interface SlideRendererProps {
  slide: Slide;
  scale?: number;
  interactive?: boolean;
  className?: string;
  showSlideNumber?: boolean;
  slideIndex?: number;
}

const SLIDE_WIDTH = 800;
const SLIDE_HEIGHT = 600;

const PLACEHOLDER_SVG = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999" font-size="14">Image</text></svg>`;
const PLACEHOLDER_DATA_URL = `data:image/svg+xml,${encodeURIComponent(PLACEHOLDER_SVG)}`;

function SlideRenderer({
                         slide,
                         scale = 1,
                         interactive = false,
                         className = "",
                         showSlideNumber = false,
                         slideIndex = 0,
                       }: SlideRendererProps) {
  const { t } = useTranslation(); // Добавить
  const containerRef = useRef<HTMLDivElement>(null);
  const isAreaSelectingRef = useRef(false);
  const dispatch = useAppDispatch();

  const { handleElementSelect, handleElementMove, handleElementResize } = usePresentation();

  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [editingElement, setEditingElement] = useState<TextElement | null>(null);

  const selectionState = useAppSelector((state) => state.selection);
  const selectedElementIds = selectionState.selectedElementIds;

  const getAllElements = useCallback(() => {
    return (slide.elements || []).map(el => ({
      id: el.id,
      x: el.x,
      y: el.y,
      width: el.width,
      height: el.height,
    }));
  }, [slide.elements]);

  const {
    isSelecting: isAreaSelecting,
    selectionRect,
    selectionRef,
    handleMouseDown: handleAreaMouseDown,
  } = useAreaSelection({
    containerRef,
    onSelectionChange: (elementIds) => {
      if (elementIds.length > 0 && interactive) {
        handleElementSelect('', false);
        elementIds.forEach((id, index) => {
          handleElementSelect(id, index > 0);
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
    onElementMove: handleElementMove,
    slideElements: slide.elements || [],
    slideWidth: SLIDE_WIDTH,
    slideHeight: SLIDE_HEIGHT
  });

  const {
    isResizing,
    resizingElementId,
    currentResizeDirection,
    handleResizeStart
  } = useResize({
    onElementResize: handleElementResize,
    slideWidth: SLIDE_WIDTH,
    slideHeight: SLIDE_HEIGHT
  });

  const getSlideStyle = useCallback((bg: Slide["background"]) => {
    if (!bg) return {
      backgroundColor: "#f9f5ff",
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
        const direction = bg.direction === "horizontal" ? "to right" :
          bg.direction === "vertical" ? "to bottom" : "circle at center";
        return {
          ...baseStyle,
          background: `linear-gradient(${direction}, ${bg.colors.join(", ")})`,
        };
      default:
        return { ...baseStyle, backgroundColor: "#f9f5ff" };
    }
  }, []);

  const handleTextDoubleClick = useCallback((e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    if (element.type === 'text' && interactive) {
      setEditingElement(element as TextElement);
      setEditingElementId(element.id);
    }
  }, [interactive]);

  const handleRichTextSave = useCallback((updates: Partial<TextElement>) => {
    if (editingElement) {
      dispatch(updateTextElement({
        slideId: slide.id,
        elementId: editingElement.id,
        updates
      }));
      setEditingElementId(null);
      setEditingElement(null);
    }
  }, [dispatch, editingElement, slide.id]);

  const handleElementClick = useCallback((e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    if (isAreaSelectingRef.current) return;
    const isMultiSelect = e.ctrlKey || e.metaKey || e.shiftKey;
    handleElementSelect(element.id, isMultiSelect);
  }, [handleElementSelect]);

  const handleElementMouseDownEvent = useCallback((e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    e.preventDefault();
    if (isAreaSelecting) return;
    if (!interactive || isResizing) return;

    const elementsToDrag = selectedElementIds.includes(element.id)
      ? selectedElementIds
      : [element.id];

    if (!selectedElementIds.includes(element.id)) {
      handleElementSelect(element.id, false);
    }

    handleElementMouseDown(e, element, elementsToDrag);
  }, [interactive, isAreaSelecting, isResizing, selectedElementIds, handleElementSelect, handleElementMouseDown]);

  const handleContainerMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = e.target as HTMLElement;
    if (target.closest(`.${styles.slideElement}`)) return;
    if (containerRef.current?.contains(target)) {
      isAreaSelectingRef.current = true;
      handleAreaMouseDown(e);
    }
  }, [handleAreaMouseDown]);

  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if ((target === containerRef.current ||
        target.closest(`.${styles.slideContainer}`) === containerRef.current) &&
      !target.closest(`.${styles.slideElement}`)) {
      handleElementSelect('', false);
    }
  }, [handleElementSelect]);

  const getElementStyle = useCallback((el: SlideElement) => {
    const baseStyle = {
      left: el.x,
      top: el.y,
      width: Math.max(el.type === 'text' ? 40 : 20, el.width),
      height: Math.max(el.type === 'text' ? 30 : 20, el.height),
      cursor: interactive ? (draggingElements.includes(el.id) ? "grabbing" : "grab") : "default",
    };

    if (el.type === 'text') {
      const textElement = el as TextElement;
      return {
        ...baseStyle,
        backgroundColor: textElement.backgroundColor || 'transparent',
        color: textElement.color || '#2d3748',
        fontFamily: textElement.fontFamily || "'Segoe UI', 'Roboto', sans-serif",
        fontSize: `${textElement.fontSize || 24}px`,
        overflow: 'hidden',
        wordWrap: 'break-word',
        whiteSpace: 'normal',
        padding: '4px',
        boxSizing: 'border-box' as const,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        minWidth: '40px',
        minHeight: '30px',
        lineHeight: 'normal',
      };
    }

    return baseStyle;
  }, [interactive, draggingElements]);

  const handleResizeHandleMouseDown = useCallback((e: React.MouseEvent, element: SlideElement, direction: ResizeDirection) => {
    e.stopPropagation();
    e.preventDefault();
    handleResizeStart(e, element, direction);
  }, [handleResizeStart]);

  const renderResizeHandles = useCallback((element: SlideElement) => {
    if (!interactive || selectedElementIds.length !== 1 || !selectedElementIds.includes(element.id)) {
      return null;
    }

    const handles = [
      { position: 'top-left', cursor: 'nw-resize' },
      { position: 'top', cursor: 'n-resize' },
      { position: 'top-right', cursor: 'ne-resize' },
      { position: 'right', cursor: 'e-resize' },
      { position: 'bottom-right', cursor: 'se-resize' },
      { position: 'bottom', cursor: 's-resize' },
      { position: 'bottom-left', cursor: 'sw-resize' },
      { position: 'left', cursor: 'w-resize' },
    ];

    return handles.map(handle => (
      <div
        key={handle.position}
        className={`${styles.resizeHandle} ${styles[handle.position]}`}
        style={{ cursor: handle.cursor }}
        onMouseDown={(e) => handleResizeHandleMouseDown(e, element, handle.position as ResizeDirection)}
        title={t('slideRenderer.resizeHandle')} /* Добавить перевод */
      />
    ));
  }, [interactive, selectedElementIds, handleResizeHandleMouseDown, t]);

  const renderElementContent = useCallback((el: SlideElement) => {
    if (el.type === "text") {
      const textElement = el as TextElement;
      const hasRichText = textElement.richTextContent && textElement.richTextContent.trim() !== '';

      if (hasRichText) {
        try {
          const richContent = deserializeRichText(textElement.richTextContent!);
          if (richContent?.html) {
            const safeHtml = safeRenderHtml(richContent.html);
            return (
              <div
                onDoubleClick={(e) => handleTextDoubleClick(e, el)}
                style={{
                  width: "100%",
                  height: "100%",
                  padding: "2px 4px",
                  boxSizing: "border-box",
                  overflow: "visible",
                  fontFamily: textElement.fontFamily,
                  color: textElement.color,
                  backgroundColor: textElement.backgroundColor || "transparent",
                  fontSize: `${textElement.fontSize || 24}px`,
                  lineHeight: "normal",
                  cursor: interactive ? 'text' : 'default',
                  userSelect: 'none',
                }}
                title={t('slideRenderer.doubleClickToEdit')} /* Добавить перевод */
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />
            );
          }
        } catch (error) {
          console.error('Error rendering rich text:', error);
        }
      }

      return (
        <div
          onDoubleClick={(e) => handleTextDoubleClick(e, el)}
          style={{
            width: "100%",
            height: "100%",
            padding: "2px 4px",
            boxSizing: "border-box",
            overflow: "visible",
            wordWrap: "break-word",
            whiteSpace: "normal",
            lineHeight: "normal",
            fontFamily: textElement.fontFamily,
            color: textElement.color,
            backgroundColor: textElement.backgroundColor || "transparent",
            fontSize: `${textElement.fontSize || 24}px`,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "flex-start",
            wordBreak: "break-word",
            cursor: interactive ? 'text' : 'default',
          }}
          title={t('slideRenderer.doubleClickToEdit')} /* Добавить перевод */
        >
          {textElement.content || t('slideRenderer.textPlaceholder')} /* Добавить перевод */
        </div>
      );
    } else if (el.type === "image") {
      return (
        <img
          src={(el as any).url || PLACEHOLDER_DATA_URL}
          alt=""
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: (el as any).objectFit || "contain",
            pointerEvents: 'none',
            userSelect: 'none',
          }}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = PLACEHOLDER_DATA_URL;
          }}
          onDragStart={(e) => e.preventDefault()}
        />
      );
    }
    return null;
  }, [handleTextDoubleClick, interactive, t]);

  const shouldShowSelectionBorder = useCallback((elementId: string) => {
    return selectedElementIds.includes(elementId) && !draggingElements.includes(elementId);
  }, [selectedElementIds, draggingElements]);

  if (!slide || !slide.elements) {
    return (
      <div
        ref={containerRef}
        className={`${styles.slideContainer} ${className}`}
        style={{
          ...getSlideStyle(slide?.background),
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          position: 'relative',
          cursor: 'default',
        }}
      >
        {showSlideNumber && (
          <div className={styles.slideNumber}>
            {slideIndex + 1}
          </div>
        )}
        <div className={styles.emptySlide}>
          <p>{t('slideRenderer.emptySlide')}</p> {/* Добавить перевод */}
        </div>
      </div>
    );
  }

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
          } ${resizingElementId === el.id ? styles.resizing : ""} ${
            el.type === 'text' ? styles.textElement : ''
          }`}
          style={getElementStyle(el)}
          onClick={(e) => handleElementClick(e, el)}
          onMouseDown={(e) => handleElementMouseDownEvent(e, el)}
          draggable={false}
          data-element-id={el.id}
          onMouseEnter={(e) => {
            if (el.type === 'image') {
              e.currentTarget.style.border = '1px solid rgba(138, 43, 226, 0.5)';
            }
          }}
          onMouseLeave={(e) => {
            if (el.type === 'image' && !selectedElementIds.includes(el.id)) {
              e.currentTarget.style.border = 'none';
            }
          }}
        >
          {renderElementContent(el)}
          {renderResizeHandles(el)}

          {shouldShowSelectionBorder(el.id) && (
            <div className={styles.selectionBorder} />
          )}
        </div>
      ))}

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
          }}
        />
      )}

      {editingElement && (
        <RichTextEditor
          element={editingElement}
          onSave={handleRichTextSave}
          onClose={() => {
            setEditingElementId(null);
            setEditingElement(null);
          }}
          isOpen={true}
        />
      )}
    </div>
  );
}

export default SlideRenderer;
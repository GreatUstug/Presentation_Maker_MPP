// SlideRenderer.tsx
import { useRef } from 'react';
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

  const handleElementClick = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    onElementClick?.(element.id);
  };

  return (
    // В функции SlideRenderer
    <div
      ref={containerRef}
      className={`${styles.slideContainer} ${className}`}
      style={{
        ...getSlideStyle(slide.background),
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        width: '100%',
        height: '100%',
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
          } ${interactive ? styles.interactive : ""}`}
          style={{
            left: el.x,
            top: el.y,
            width: el.width,
            height: el.height,
            cursor: interactive ? "grab" : "default",
          }}
          onClick={(e) => handleElementClick(e, el)}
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
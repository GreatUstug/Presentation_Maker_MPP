// ViewerSlideShow.tsx
import { useRef } from 'react';
import styles from "./styles/ViewerSlideShow.module.css";
import type { Slide } from "../types/slides.ts";

// Функция, которая возвращает стили фона слайда
const getSlideStyle = (bg: Slide["background"]) => {
  if (!bg) {
    return { backgroundColor: "#f3e4f5" };
  }

  if (bg.type === "color") {
    return { backgroundColor: bg.value };
  }

  if (bg.type === "image") {
    return {
      backgroundImage: `url(${bg.url})`,
      backgroundSize: "cover",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center",
    };
  }

  if (bg.type === "gradient") {
    const direction =
      bg.direction === "horizontal"
        ? "to right"
        : bg.direction === "vertical"
          ? "to bottom"
          : "circle at center";
    return {
      background: `linear-gradient(${direction}, ${bg.colors.join(", ")})`,
    };
  }

  return { backgroundColor: "#f3e4f5" };
};

interface ViewerSlideShowProps {
  slide: Slide;
  index: number;
  currentIndex: number;
  onSelectSlide: (index: number) => void;
  // onDragStart: (index: number) => void;
  // onDragOver: (index: number) => void;
  // onDrop: (fromIndex: number, toIndex: number) => void;
  // isDragging: boolean;
}

function ViewerSlideShow({
                           slide,
                           index,
                           currentIndex,
                           onSelectSlide,
                           // onDragStart,
                           // onDragOver,
                           // onDrop,
                           // isDragging,
                         }: ViewerSlideShowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // const [offset, setOffset] = useState<{ startX: number; startY: number } | null>(null);
  const scale = 0.3;
  const slideWidth = 900;
  const slideHeight = 600;

  const handleClick = () => {
    onSelectSlide(index);
    console.log(`ID: ${slide.id}, Порядковый номер: ${index + 1}`);
  };

  const getScaledStyle = (x: number, y: number, width: number, height: number) => {
    if (!containerRef.current) {
      return {
        left: `${(x / slideWidth) * 100}%`,
        top: `${(y / slideHeight) * 100}%`,
        width: `${(width / slideWidth) * 100}%`,
        height: `${(height / slideHeight) * 100}%`,
      };
    }

    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;

    const scaledWidth = slideWidth * scale;
    const scaledHeight = slideHeight * scale;

    const left = (x / slideWidth) * scaledWidth;
    const top = (y / slideHeight) * scaledHeight;
    const widthScaled = (width / slideWidth) * scaledWidth;
    const heightScaled = (height / slideHeight) * scaledHeight;

    return {
      left: `${(left / containerWidth) * 100}%`,
      top: `${(top / containerHeight) * 100}%`,
      width: `${(widthScaled / containerWidth) * 100}%`,
      height: `${(heightScaled / containerHeight) * 100}%`,
    };
  };

  // --- Drag'n'Drop логика ---
  // const handleMouseDown = (e: React.MouseEvent) => {
  //   // Проверяем, что клик не на элементе внутри слайда, а на самом слайде
  //   if ((e.target as HTMLElement).closest(`.${styles.slideElement}`)) return;
  //
  //   onDragStart(index);
  //
  //   // Запоминаем начальные координаты
  //   setOffset({ startX: e.clientX, startY: e.clientY });
  //
  //   if (containerRef.current) {
  //     containerRef.current.style.zIndex = '1000';
  //   }
  //
  //   document.addEventListener('mousemove', handleMouseMove);
  //   document.addEventListener('mouseup', handleMouseUp, { once: true });
  //
  //   e.preventDefault();
  // };
  //
  // const handleMouseMove = (event: MouseEvent) => {
  //   if (!containerRef.current || !offset) return;
  //
  //   // Вычисляем сдвиг относительно начальной позиции
  //   const deltaX = event.clientX - offset.startX;
  //   const deltaY = event.clientY - offset.startY;
  //
  //   // Применяем трансформацию
  //   containerRef.current.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
  // };
  //
  // const handleMouseUp = () => {
  //   document.removeEventListener('mousemove', handleMouseMove);
  //   document.removeEventListener('mouseup', handleMouseUp);
  //
  //   if (!offset) return;
  //
  //   // Определяем, куда бросили
  //   const elemBelow = document.elementFromPoint(offset.startX, offset.startY);
  //   if (elemBelow && containerRef.current && elemBelow !== containerRef.current) {
  //     const droppable = elemBelow.closest(`.${styles.viewerSlideShow}`);
  //     if (droppable) {
  //       const targetIndex = Number(droppable.getAttribute('data-index'));
  //       if (!isNaN(targetIndex)) {
  //         onDrop(index, targetIndex); // index - текущий индекс слайда
  //       }
  //     }
  //   }
  //
  //   // Сбрасываем transform и offset
  //   if (containerRef.current) {
  //     containerRef.current.style.transform = '';
  //     containerRef.current.style.zIndex = '';
  //   }
  //   setOffset(null);
  // };
  // // --- Конец Drag'n'Drop ---

  return (
    <div
      ref={containerRef}
      className={`${styles.viewerSlideShow} ${index === currentIndex ? styles.currSlide : ''} `}
      onClick={handleClick}
      // onMouseDown={handleMouseDown}
      data-index={index}
      style={getSlideStyle(slide.background)}
    >
      <div className={styles.viewerSlideShowNum}>
        {index + 1}
      </div>

      {slide.elements.map((el) => {
        const elementStyle = getScaledStyle(el.x, el.y, el.width, el.height);

        return (
          <div
            key={el.id}
            className={styles.slideElement}
            style={{
              ...elementStyle,
              pointerEvents: "none",
              position: "absolute",
            }}
          >
            {el.type === "text" ? (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  color: el.color,
                  fontFamily: el.fontFamily,
                  fontSize: `${Math.max(8, el.fontSize * scale)}px`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {el.content}
              </div>
            ) : el.type === "image" ? (
              <img
                src={el.url}
                alt="element"
                draggable="false"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default ViewerSlideShow;
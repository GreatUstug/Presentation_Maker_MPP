// SlideShow.tsx
import styles from "./styles/SlideShow.module.css";
import type { Slide } from "../types/slides.ts";
import type { SlideElement, Background } from "../types/slideContent.ts";

// Функция, которая возвращает стили фона слайда
const getSlideStyle = (bg: Background | null) => {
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

// Функция для вывода фона в консоль
const getSlideBackgroundVal = (bg: Background) => {
  if (!bg) return "none";
  if (bg.type === "gradient") return `gradient (${bg.direction})`;
  if (bg.type === "image") return `image (${bg.source})`;
  if (bg.type === "color") return bg.value;
  return "none";
};

interface SlideShowProps {
  slide: Slide;
  onElementSelect: (elementId: string) => void;
}

function SlideShow({ slide, onElementSelect }: SlideShowProps) {
  const slideBackgroundValue = getSlideBackgroundVal(slide.background);

  const handleElementClick = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    onElementSelect(element.id);
    console.log(`ID элемента: ${element.id}, Фон слайда: ${slideBackgroundValue}`);
  };

  return (
    <div className={styles.SlideShowContainer}>
      <div
        className={styles.SlideShow}
        style={getSlideStyle(slide.background)}
      >
        {slide.elements.map((el) => (
          <div
            key={el.id}
            className={styles.slideElement}
            style={{
              left: el.x,
              top: el.y,
              width: el.width,
              height: el.height,
              cursor: "pointer",
            }}
            onClick={(e) => handleElementClick(e, el)}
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
                }}
              >
                {el.content}
              </div>
            ) : el.type === "image" ? (
              <img
                src={el.url}
                alt="element"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export default SlideShow;
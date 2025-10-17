// ViewerSlideShow.tsx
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
}

function ViewerSlideShow({ slide, index, currentIndex, onSelectSlide }: ViewerSlideShowProps) {
  const handleClick = () => {
    onSelectSlide(index);
    console.log(`ID: ${slide.id}, Порядковый номер: ${index + 1}`);
  };

  return (
    <div
      className={`${styles.viewerSlideShow} ${index === currentIndex ? styles.current : ''}`}
      onClick={handleClick}
      style={getSlideStyle(slide.background)}
    >
      {/* Отображаем элементы слайда */}
      {slide.elements.map((el) => (
        <div
          key={el.id}
          className={styles.slideElement}
          style={{
            left: `${(el.x / 900) * 100}%`,
            top: `${(el.y / 600) * 100}%`,
            width: `${(el.width / 800) * 100}%`,
            height: `${(el.height / 600) * 100}%`,
            pointerEvents: "none",
          }}
        >
          {el.type === "text" ? (
            <div
              style={{
                width: "100%",
                height: "100%",
                color: el.color,
                fontFamily: el.fontFamily,
                fontSize: `${Math.max(8, (el.fontSize / 30) * 10)}px`, // масштабируем шрифт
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
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : null}
        </div>
      ))}
      <p className={styles.viewSlideShowNum}>{index + 1}</p>
    </div>
  );
}

export default ViewerSlideShow;
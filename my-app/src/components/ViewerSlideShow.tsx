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
}

function ViewerSlideShow({ slide, index }: ViewerSlideShowProps) {
  const handleClick = () => {
    console.log(`ID: ${slide.id}, Порядковый номер: ${index + 1}`);
  };

  return (
    <div
      className={styles.viewerSlideShow}
      onClick={handleClick}
      style={getSlideStyle(slide.background)} // ← добавили стиль фона
    >
      <p className={styles.viewSlideShowNum}>{index + 1}</p>
    </div>
  );
}

export default ViewerSlideShow;
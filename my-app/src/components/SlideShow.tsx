// SlideShow.tsx
import styles from "./styles/SlideShow.module.css";
import type { Slide } from "../types/slides.ts";
import SlideRenderer from './SlideRenderer';

interface SlideShowProps {
  slide: Slide;
  onElementSelect: (elementId: string) => void;
  onElementMove: (elementId: string, newX: number, newY: number) => void; // Добавьте этот пропс
}

function SlideShow({ slide, onElementSelect, onElementMove }: SlideShowProps) {
  return (
    <div className={styles.SlideShowContainer}>
      <SlideRenderer
        slide={slide}
        scale={1}
        interactive={true}
        onElementClick={onElementSelect}
        onElementMove={onElementMove} // Передаем обработчик
        className={styles.SlideShow}
      />
    </div>
  );
}

export default SlideShow;
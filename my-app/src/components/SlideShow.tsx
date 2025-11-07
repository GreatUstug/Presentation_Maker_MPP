// SlideShow.tsx (обновленная версия)
import styles from "./styles/SlideShow.module.css";
import type { Slide } from "../types/slides.ts";
import SlideRenderer from './SlideRenderer';

interface SlideShowProps {
  slide: Slide;
  onElementSelect: (elementId: string) => void;
}

function SlideShow({ slide, onElementSelect }: SlideShowProps) {
  return (
    <div className={styles.SlideShowContainer}>
      <SlideRenderer
        slide={slide}
        scale={1}
        interactive={true}
        onElementClick={onElementSelect}
        className={styles.SlideShow}
      />
    </div>
  );
}

export default SlideShow;
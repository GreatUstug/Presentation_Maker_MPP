// SlideShow.tsx
import styles from "./SlideShow.module.css";
import type { Slide } from "../../types/slides.ts";
import SlideRenderer from '../SlideRenderer/SlideRenderer';

interface SlideShowProps {
  slide: Slide;
  onElementSelect: (elementId: string, isMultiSelect?: boolean) => void;
  onElementMove: (elementId: string, newX: number, newY: number) => void;
  selectedElementIds: string[];
  onElementResize?: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
}

function SlideShow({ slide, onElementSelect, onElementMove, selectedElementIds, onElementResize }: SlideShowProps) {
  return (
    <div className={styles.SlideShowContainer}>
      <SlideRenderer
        slide={slide}
        scale={1}
        interactive={true}
        selectedElementIds={selectedElementIds} // Передаем в SlideRenderer
        onElementClick={onElementSelect}
        onElementMove={onElementMove}
        className={styles.SlideShow}
        onElementResize={onElementResize}
      />
    </div>
  );
}

export default SlideShow;